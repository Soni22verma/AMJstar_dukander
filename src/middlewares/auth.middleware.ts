import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../services/token.service';

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  try {
    console.log('📬 Raw Cookie Header:', req.headers.cookie);
    console.log('📦 Parsed Cookies:', req.cookies);
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({ message: 'No token provided, authorization denied' });
    }

    const decoded = verifyToken(token);
    // Attach the decoded payload to req.user
    req.user = decoded;
    
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token is not valid' });
  }
};

export const requireRole = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user;
    if (!user || !roles.includes(user.role)) {
      return res.status(403).json({ message: 'Access denied: insufficient permissions' });
    }
    next();
  };
};
