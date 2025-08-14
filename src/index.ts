import 'reflect-metadata';
import express from 'express';
import helmet from 'helmet';
import { AppDataSource } from './config/typeorm.config';
import { loadEnv } from './config/env';
import { logger, requestLogger } from './utils/logger';
import { rateLimiter } from './middleware/rateLimiter';
import { errorHandler } from './middleware/errorHandler';
import { authJwt } from './middleware/authJwt';
import { router } from './routes';

async function bootstrap() {
  const env = loadEnv();

  try {
    await AppDataSource.initialize();
    logger.info('Database connected');
  } catch (err) {
    logger.error('Database connection error', err);
    process.exit(1);
  }

  const app = express();
  app.use(helmet());
  app.use(express.json());
  app.use(requestLogger);
  app.use(rateLimiter);
  
  app.use('/api', (req, res, next) => {
    if (req.path === '/auth/login') {
      return next();
    }
    authJwt(req, res, next);
  });
  
  app.use('/api', router);
  app.use(errorHandler);

  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  const port = env.port;
  app.listen(port, () => {
    logger.info(`Server running on port ${port}`);
  });
}

bootstrap();