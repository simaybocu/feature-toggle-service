import Redis from 'ioredis';
import { loadEnv } from '../config/env';
import { logger } from './logger';

const env = loadEnv();

export const redisClient = new Redis(env.redisUrl);

redisClient.on('connect', () => {
  logger.info('[Redis] Connected');
});

redisClient.on('error', (err) => {
  logger.error('[Redis] Error:', err);
});
