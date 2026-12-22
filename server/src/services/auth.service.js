import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

function getJwtSecret() {
  const secret = process.env.JWT_SECRET || env.JWT_SECRET;
  if (!secret) {
    throw new ApiError(500, 'Authentication service is not configured');
  }
  return secret;
}

export function getCookieName() {
  return process.env.COOKIE_NAME || env.COOKIE_NAME || 'portfolio_admin_token';
}

export function parseDurationToMs(duration = '1d') {
  const match = String(duration).trim().match(/^(\d+)([smhd])$/);
  if (!match) return 24 * 60 * 60 * 1000;
  const value = Number(match[1]);
  const unit = match[2];
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return value * multipliers[unit];
}

export function signAdminToken(admin) {
  const expiresIn = process.env.JWT_EXPIRES_IN || env.JWT_EXPIRES_IN || '1d';
  return jwt.sign(
    {
      sub: String(admin._id),
      email: admin.email,
      role: admin.role,
    },
    getJwtSecret(),
    { expiresIn }
  );
}

export function verifyAdminToken(token) {
  return jwt.verify(token, getJwtSecret());
}

export function getAuthCookieOptions() {
  const expiresIn = process.env.JWT_EXPIRES_IN || env.JWT_EXPIRES_IN || '1d';
  const isProduction = (process.env.NODE_ENV || env.NODE_ENV) === 'production';

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: parseDurationToMs(expiresIn),
  };
}

export function getClearAuthCookieOptions() {
  const isProduction = (process.env.NODE_ENV || env.NODE_ENV) === 'production';
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
  };
}
