import { Response, NextFunction } from 'express';
import { AuthRequest } from './authJwt';

export function tenantOwnershipGuard(req: AuthRequest, res: Response, next: NextFunction) {
  const requestedTenant = req.query.tenant as string;

  if (requestedTenant && requestedTenant !== req.user?.tenantName) {
    return res.status(403).json({ message: 'Forbidden: You do not have access to this tenant.' });
  }

  return next();
}
