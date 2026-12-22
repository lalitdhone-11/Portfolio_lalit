import { Admin } from '../models/index.js';
import { getCookieName, verifyAdminToken } from '../services/auth.service.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Protects all /api/admin/* endpoints except public auth login/logout routes.
 * Verifies HttpOnly cookie JWT and loads safe Admin record (never passwordHash).
 */
export const requireAuth = asyncHandler(async (req, _res, next) => {
  const cookieName = getCookieName();
  const token = req.cookies?.[cookieName];

  if (!token) {
    throw new ApiError(401, 'Authentication required');
  }

  let payload;
  try {
    payload = verifyAdminToken(token);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Session expired. Please sign in again.');
    }
    throw new ApiError(401, 'Invalid authentication token');
  }

  const admin = await Admin.findById(payload.sub).select('email role createdAt updatedAt').lean();
  if (!admin) {
    throw new ApiError(401, 'Authentication session is no longer valid');
  }

  req.admin = {
    id: String(admin._id),
    email: admin.email,
    role: admin.role,
  };

  return next();
});
