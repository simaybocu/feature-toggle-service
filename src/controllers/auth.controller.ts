import { Router, Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';

const service = new AuthService();
export const authRouter = Router();

/**
 * POST /auth/login - Authenticates a tenant with credentials
 * Validates tenant name and password, returns JWT token on success
 */
authRouter.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenantName, password } = req.body;
    const result = await service.login(tenantName, password);
    res.json(result);
  } catch (err) {
    next(err);
  }
});