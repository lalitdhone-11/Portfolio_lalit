import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

export function createApiRateLimiter(overrides = {}) {
  return rateLimit({
    windowMs: overrides.windowMs ?? env.RATE_LIMIT_WINDOW_MS,
    max: overrides.max ?? env.RATE_LIMIT_MAX_REQUESTS,
    standardHeaders: true,
    legacyHeaders: false,
    // Authenticated Admin GET reads use their own dedicated limiter
    skip: (req) => req.method === 'GET' && req.path.startsWith('/admin/'),
    message: {
      success: false,
      message: 'Too many requests. Please try again later.',
    },
  });
}

export const apiRateLimiter = createApiRateLimiter();

export function createAdminReadRateLimiter(overrides = {}) {
  return rateLimit({
    windowMs: overrides.windowMs ?? env.RATE_LIMIT_WINDOW_MS,
    max: overrides.max ?? Math.max(300, env.RATE_LIMIT_MAX_REQUESTS * 3),
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => req.method !== 'GET',
    message: {
      success: false,
      message: 'Too many admin read requests. Please wait a moment and try again.',
    },
  });
}

export const adminReadRateLimiter = createAdminReadRateLimiter();

export function createLoginRateLimiter(overrides = {}) {
  return rateLimit({
    windowMs: overrides.windowMs ?? 15 * 60 * 1000,
    max: overrides.max ?? 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many login attempts. Please try again later.',
    },
  });
}

export const loginRateLimiter = createLoginRateLimiter();

export function createContactRateLimiter(overrides = {}) {
  return rateLimit({
    windowMs: overrides.windowMs ?? 15 * 60 * 1000,
    max: overrides.max ?? 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many contact submissions. Please try again later.',
    },
  });
}

export const contactRateLimiter = createContactRateLimiter();

export function createAnalyticsRateLimiter(overrides = {}) {
  return rateLimit({
    windowMs: overrides.windowMs ?? 60 * 1000,
    max: overrides.max ?? 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many analytics requests. Please slow down.',
    },
  });
}

export const analyticsRateLimiter = createAnalyticsRateLimiter();
