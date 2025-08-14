import { Router } from 'express';
import { authRouter } from './controllers/auth.controller';
import { featuresRouter } from './controllers/features.controller';
import { auditRouter } from './controllers/audit.controller';

export const router = Router();

router.use('/auth', authRouter);
router.use('/features', featuresRouter);
router.use('/audit-logs', auditRouter);