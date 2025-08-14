import jwt from 'jsonwebtoken';
import { loadEnv } from '../config/env';

const env = loadEnv();

export function signJwt(payload: object, options?: jwt.SignOptions) {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: '1h', ...options });
}

export function verifyJwt(token: string) {
  return jwt.verify(token, env.jwtSecret);
}