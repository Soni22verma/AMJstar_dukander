import { UserRole } from '../constants/roles';

/**
 * Extends the Express Request interface globally to type req.user.
 * This eliminates the need for (req as any).user casts everywhere.
 */
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: UserRole;
      };
    }
  }
}

export {};
