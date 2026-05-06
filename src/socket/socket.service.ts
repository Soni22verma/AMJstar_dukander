import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { registerChatSocketEvents } from '../modules/chat/chat.socket.js';
import type { AuthenticatedUser } from './socket.types.js';

// Augment Socket so TypeScript knows about our custom .user property
export interface AuthenticatedSocket extends Socket {
  user: AuthenticatedUser;
}

export class SocketService {
  private io: Server | null = null;

  constructor(server: any) {
    this.io = new Server(server, {
      cors: {
        origin: (origin, callback) => {
          // Mirror the HTTP CORS policy from app.ts
          if (!origin) return callback(null, true);
          const clean = origin.replace(/\/$/, '');
          const allowed =
            clean.startsWith('http://localhost:') ||
            clean.startsWith('http://192.168.') ||
            clean.startsWith('http://10.') ||
            clean.startsWith('http://172.') ||
            clean === 'https://spectacular-faloodeh-14ab7b.netlify.app' ||
            clean === (process.env.FRONTEND_URL ?? '').replace(/\/$/, '');
          callback(allowed ? null : new Error('CORS policy blocked'), allowed);
        },
        methods: ['GET', 'POST'],
        credentials: true
      }
    });

    this.setupAuth();
    this.setupConnection();
  }

  // ─── Auth Middleware ──────────────────────────────────────────────────────
  private setupAuth() {
    if (!this.io) return;

    this.io.use((socket: Socket, next) => {
      // 1. Try handshake.auth token (explicit, preferred)
      let token: string | undefined = socket.handshake.auth?.token;

      // 2. Fall back to httpOnly cookie (used by the web frontend)
      if (!token && socket.handshake.headers.cookie) {
        const cookies = socket.handshake.headers.cookie
          .split(';')
          .reduce<Record<string, string>>((acc, pair) => {
            const [k, v] = pair.trim().split('=');
            if (k) acc[k] = v ?? '';
            return acc;
          }, {});
        token = cookies['token'];
      }

      if (!token) return next(new Error('AUTH_NO_TOKEN'));

      jwt.verify(token, env.JWT_SECRET, (err, decoded) => {
        if (err || !decoded || typeof decoded !== 'object') {
          return next(new Error('AUTH_INVALID_TOKEN'));
        }

        // Attach the full decoded payload — this is the ONLY source of truth
        // for userId in all downstream handlers. Never use client-sent ids.
        (socket as AuthenticatedSocket).user = {
          id: (decoded as any).id,
          role: (decoded as any).role,
          phone: (decoded as any).phone,
        };

        next();
      });
    });
  }

  // ─── Connection & Feature Registration ───────────────────────────────────
  private setupConnection() {
    if (!this.io) return;

    this.io.on('connection', (socket: Socket) => {
      const authedSocket = socket as AuthenticatedSocket;
      const { id: userId, role } = authedSocket.user;
      console.log(`👤 Connected  : [${role}] ${userId} (socket ${socket.id})`);

      // Join personal room for targeted notifications
      socket.join(userId);

      // Register feature-specific events
      registerChatSocketEvents(this.io!, authedSocket);

      socket.on('disconnect', (reason) => {
        console.log(`👤 Disconnected: ${userId} — ${reason}`);
      });
    });
  }

  public getIO(): Server | null {
    return this.io;
  }
}
