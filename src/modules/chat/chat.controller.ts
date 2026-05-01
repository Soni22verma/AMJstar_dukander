import { Request, Response } from 'express';
import { Conversation } from './conversation.model';
import { Message } from './message.model';
import { Supplier } from '../supplier/supplier.model';

// ─── Get or Create Conversation ───────────────────────────────────────────────
// Uses findOneAndUpdate with upsert:true — a single atomic DB operation.
// This eliminates the race condition where two fast clicks would both pass
// the findOne check before either insert completes, producing duplicates.
export const getOrCreateConversation = async (req: Request, res: Response) => {
  try {
    const { supplierId: rawSupplierId, productId } = req.body;
    const buyerId = (req as any).user.id as string;

    if (!rawSupplierId) {
      res.status(400).json({ success: false, message: 'supplierId is required' });
      return;
    }

    // IMPORTANT: The rawSupplierId from the frontend is the Supplier Profile ID.
    // We need the User ID associated with that supplier profile for the conversation.
    const supplierProfile = await Supplier.findById(rawSupplierId);
    if (!supplierProfile) {
      res.status(404).json({ success: false, message: 'Supplier profile not found' });
      return;
    }
    const supplierId = supplierProfile.userId.toString();

    const filter = {
      buyerId,
      supplierId,
      productId: productId ?? null
    };

    // $setOnInsert only runs when a NEW document is created (upsert insert path).
    // If the conversation already exists, the document is returned as-is.
    const conversation = await Conversation.findOneAndUpdate(
      filter,
      {
        $setOnInsert: {
          buyerId,
          supplierId,
          productId: productId ?? null,
          lastMessage: '',
          lastMessageAt: new Date(),
          unreadCount: { [supplierId]: 0, [buyerId]: 0 },
          status: 'active'
        }
      },
      {
        upsert: true,
        new: true,          // return the document after operation
        setDefaultsOnInsert: true
      }
    );

    res.status(200).json({ success: true, data: conversation });
  } catch (error: any) {
    // Duplicate key error (code 11000) can theoretically still occur at the
    // index level in extreme edge cases — retry once by finding the existing doc.
    if (error?.code === 11000) {
      try {
        const { supplierId: rawSupplierId, productId } = req.body;
        const buyerId = (req as any).user.id as string;
        
        const supplierProfile = await Supplier.findById(rawSupplierId);
        const supplierId = supplierProfile ? supplierProfile.userId.toString() : rawSupplierId;

        const existing = await Conversation.findOne({
          buyerId,
          supplierId,
          productId: productId ?? null
        });
        res.status(200).json({ success: true, data: existing });
        return;
      } catch {
        // fall through
      }
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Get Messages ─────────────────────────────────────────────────────────────
// Verifies the requesting user belongs to the conversation before returning msgs.
export const getMessages = async (req: Request, res: Response) => {
  try {
    const conversationId = req.params['conversationId'];
    const userId = (req as any).user.id as string;

    if (!conversationId) {
      res.status(400).json({ success: false, message: 'conversationId is required' });
      return;
    }

    // Security: confirm this user is a participant
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      res.status(404).json({ success: false, message: 'Conversation not found' });
      return;
    }

    const isMember =
      conversation.buyerId.toString() === userId ||
      conversation.supplierId.toString() === userId;

    if (!isMember) {
      res.status(403).json({ success: false, message: 'Access denied' });
      return;
    }

    const messages = await Message.find({ conversationId }).sort({ createdAt: 1 });

    res.status(200).json({ success: true, data: messages });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Get Conversations ────────────────────────────────────────────────────────
export const getConversations = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    const conversations = await Conversation.find({
      $or: [{ buyerId: userId }, { supplierId: userId }]
    })
      .populate('buyerId', 'name email')
      .populate('supplierId', 'name email')
      .populate('productId', 'name images')
      .sort({ lastMessageAt: -1 })
      .lean();

    // Enrich supplier objects with their Business Names
    const enriched = await Promise.all(conversations.map(async (conv: any) => {
      if (conv.supplierId && !conv.supplierId.name) {
        try {
          const profile = await Supplier.findOne({ userId: conv.supplierId._id });
          if (profile) {
            conv.supplierId.name = profile.businessName;
          }
        } catch (e) {
          // ignore
        }
      }
      return conv;
    }));

    res.status(200).json({ success: true, data: enriched });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
