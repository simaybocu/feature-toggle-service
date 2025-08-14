import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { Request } from 'express';
import { redisClient } from '../utils/redisClient';

export const rateLimiter = rateLimit({
  store: new RedisStore({
    sendCommand: (...args: [string, ...string[]]) =>
      redisClient.call(...args) as unknown as Promise<string>
  }),
  windowMs: 60_000,
  max: 100,
  keyGenerator: (req: Request): string => {
    const apiKey = req.headers['x-api-key'];
    return typeof apiKey === 'string' ? apiKey : (req.ip || '').toString();
  },
  handler: (req, res) => {
    res.status(429).json({ message: 'Too many requests' });
  },
  headers: true
});
