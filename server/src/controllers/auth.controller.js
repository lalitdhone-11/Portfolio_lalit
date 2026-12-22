import bcrypt from 'bcryptjs';
import { Admin } from '../models/index.js';
import {
  getCookieName,
  signAdminToken,
  getAuthCookieOptions,
  getClearAuthCookieOptions,
} from '../services/auth.service.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const loginAdmin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const admin = await Admin.findOne({ email }).select('+passwordHash');
  // Generic failure message so callers cannot enumerate whether an email exists
  if (!admin) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const passwordValid = await bcrypt.compare(password, admin.passwordHash);
  if (!passwordValid) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = signAdminToken(admin);
  res.cookie(getCookieName(), token, getAuthCookieOptions());

  res.status(200).json({
    success: true,
    admin: {
      id: String(admin._id),
      email: admin.email,
      role: admin.role,
    },
  });
});

export const logoutAdmin = asyncHandler(async (_req, res) => {
  res.clearCookie(getCookieName(), getClearAuthCookieOptions());
  res.status(200).json({
    success: true,
    message: 'Signed out successfully',
  });
});

export const getCurrentAdmin = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    admin: req.admin,
  });
});
