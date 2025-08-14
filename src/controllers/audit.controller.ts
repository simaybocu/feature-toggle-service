import { Router, Response, NextFunction } from 'express';
import { AuditService } from '../services/audit.service';
import { AuthRequest } from '../middleware/authJwt';

const auditService = new AuditService();
export const auditRouter = Router();

/**
 * GET /audit-logs - Retrieves audit logs
 * Returns audit trail records showing before/after states of operations
 * Tracks all performed operations with their previous and current values
 * Requires authentication
 */
auditRouter.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { page, limit } = req.query;
    const data = await auditService.list(Number(page) || 1, Number(limit) || 20);
    res.json(data);
  } catch (err) {
    next(err);
  }
});
