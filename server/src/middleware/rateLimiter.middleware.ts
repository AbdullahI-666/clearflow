import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

const shouldSkipInTest = () =>
  process.env.NODE_ENV === 'test' && process.env.ENABLE_RATE_LIMIT_IN_TEST !== 'true';

export const generalLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_GENERAL_WINDOW_MS,
  max: env.RATE_LIMIT_GENERAL_MAX,
  message: { success: false, message: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
  skip: shouldSkipInTest,
});

export const authLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_AUTH_WINDOW_MS,
  max: env.RATE_LIMIT_AUTH_MAX,
  skipSuccessfulRequests: true,
  message: { success: false, message: 'Too many failed authentication attempts. Please try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
  skip: shouldSkipInTest,
});

export const registerLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_AUTH_WINDOW_MS,
  max: 25,
  message: { success: false, message: 'Too many registration attempts from this IP, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
  skip: shouldSkipInTest,
});
