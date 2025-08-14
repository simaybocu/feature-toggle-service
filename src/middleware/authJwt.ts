import { Request, Response, NextFunction } from 'express';
import { verifyJwt } from '../utils/jwt';

export interface AuthRequest extends Request {
  user?: {
    tenantId: number;
    tenantName: string;
    iat: number;
    exp: number;
  };
}

export function authJwt(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Missing or malformed Authorization header' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = verifyJwt(token) as any;
    (req as AuthRequest).user = {
      tenantId: decoded.tenantId,
      tenantName: decoded.tenantName,
      iat: decoded.iat,
      exp: decoded.exp,
    };
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}
