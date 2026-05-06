import type { Server } from 'socket.io';
import { Conversation } from './conversation.model.js';
import { Message } from './message.model.js';
import type { AuthenticatedSocket } from '../../socket/socket.service.js';

// ─── Rate Limiting (token bucket) ────────────────────────────────────────────
// Max 20 messages per 30 seconds per socket connection
const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_WINDOW_MS = 30_000;

interface RateBucket {
  count: number;
  resetAt: number;
}

const rateBuckets = new Map<string, RateBucket>();

function isRateLimited(socketId: string): boolean {
  const now = Date.now();
  let bucket = rateBuckets.get(socketId);

  if (!bucket || now > bucket.resetAt) {
    bucket = { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
    rateBuckets.set(socketId, bucket);
  }

  if (bucket.count >= RATE_LIMIT_MAX) return true;
  bucket.count++;
  return false;
}

function clearRateBucket(socketId: string) {
  rateBuckets.delete(socketId);
}

// ─── Membership Guard ─────────────────────────────────────────────────────────
// Returns the conversation only if the userId is buyerId or supplierId.
// Returns null otherwise — caller should reject the request.
async function getConversationIfMember(conversationId: string, userId: string) {
  if (!conversationId) return null;
  const conv = await Conversation.findById(conversationId);
  if (!conv) return null;
  const isMember =
    conv.buyerId.toString() === userId ||
    conv.supplierId.toString() === userId;
  return isMember ? conv : null;
}

// ─── Chat Socket Events ───────────────────────────────────────────────────────
export function registerChatSocketEvents(io: Server, socket: AuthenticatedSocket) {
  // userId comes ONLY from the verified JWT — never from the client payload
  const userId = socket.user.id;

  // ── 1. Join a conversation room ──────────────────────────────────────────
  // Before joining, verify the user is a participant in that conversation.
  // Without this check, any authenticated user could join any conversationId
  // and eavesdrop on messages broadcast to that room.
  socket.on('join_conversation', async (conversationId: string) => {
    try {
      const conv = await getConversationIfMember(conversationId, userId);
      if (!conv) {
        socket.emit('chat_error', {
          code: 'FORBIDDEN',
          message: 'You are not a participant in this conversation.'
        });
        return;
      }
      socket.join(conversationId);
      console.log(`💬 [${userId}] joined conversation: ${conversationId}`);
    } catch (err) {
      console.error('join_conversation error:', err);
    }
  });

  // ── 2. Send a message ────────────────────────────────────────────────────
  socket.on(
    'send_message',
    async (data: { conversationId: string; receiverId: string; text: string }) => {
      // Rate limit check
      if (isRateLimited(socket.id)) {
        socket.emit('chat_error', {
          code: 'RATE_LIMITED',
          message: 'You are sending messages too fast. Please slow down.'
        });
        return;
      }

      const { conversationId, receiverId, text } = data;

      // Input validation
      if (!conversationId || !receiverId || !text?.trim()) {
        socket.emit('chat_error', { code: 'INVALID_PAYLOAD', message: 'Invalid message data.' });
        return;
      }

      try {
        // Membership guard — sender must belong to this conversation
        const conversation = await getConversationIfMember(conversationId, userId);
        if (!conversation) {
          socket.emit('chat_error', {
            code: 'FORBIDDEN',
            message: 'You are not a participant in this conversation.'
          });
          return;
        }

        // Persist — senderId is ALWAYS from the JWT, never trusted from client
        const message = await Message.create({
          conversationId,
          senderId: userId,
          receiverId,
          text: text.trim()
        });

        // Update conversation metadata
        conversation.lastMessage = text.trim();
        conversation.lastMessageAt = new Date();
        const currentCount = conversation.unreadCount.get(receiverId) || 0;
        conversation.unreadCount.set(receiverId, currentCount + 1);
        await conversation.save();

        // Broadcast to conversation room
        io.to(conversationId).emit('new_message', message);

        // Notify receiver in their personal room
        io.to(receiverId).emit('new_notification', {
          type: 'CHAT_MESSAGE',
          conversationId,
          senderId: userId,
          text: text.trim()
        });

        console.log(`✉️  [${conversationId}] ${userId} → ${receiverId}`);
      } catch (error) {
        console.error('send_message error:', error);
        socket.emit('chat_error', { code: 'SERVER_ERROR', message: 'Failed to send message.' });
      }
    }
  );

  // ── 3. Typing indicator ──────────────────────────────────────────────────
  // No membership check needed here — worst case someone sends a useless
  // typing event to a room they're not in (they won't be in the room so
  // no one receives it). But we still guard to avoid unnecessary DB reads.
  socket.on(
    'typing',
    (data: { conversationId: string; isTyping: boolean }) => {
      if (!data?.conversationId) return;
      socket.to(data.conversationId).emit('user_typing', {
        userId,
        isTyping: data.isTyping
      });
    }
  );

  // ── 4. Mark messages as read ─────────────────────────────────────────────
  socket.on('mark_read', async (conversationId: string) => {
    try {
      // Membership guard
      const conv = await getConversationIfMember(conversationId, userId);
      if (!conv) return; // silently ignore — not a security risk, just deny

      await Message.updateMany(
        { conversationId, receiverId: userId, isRead: false },
        { $set: { isRead: true } }
      );

      conv.unreadCount.set(userId, 0);
      await conv.save();

      // Broadcast to EVERYONE in the room so the sender sees double ticks
      io.to(conversationId).emit('messages_read', { 
        conversationId,
        readerId: userId
      });
    } catch (error) {
      console.error('mark_read error:', error);
    }
  });

  // ── 5. Cleanup on disconnect ─────────────────────────────────────────────
  socket.on('disconnect', () => {
    clearRateBucket(socket.id);
  });
}
