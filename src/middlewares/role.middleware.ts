import { Request, Response, NextFunction } from 'express';
import { UserRole } from '../constants/roles';

/**
 * Role-based access control middleware.
 * Use AFTER requireAuth middleware.
 * 
 * Usage: router.get('/admin/...', requireAuth, requireRole('admin'), controller)
 */
export const requireRole = (...roles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ success: false, message: 'Unauthorized: No session found' });
    }

    if (!roles.includes(user.role as UserRole)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Requires one of [${roles.join(', ')}] role`,
      });
    }

    next();
  };
};
