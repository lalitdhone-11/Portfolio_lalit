import { Router } from 'express';
import { loginAdmin, logoutAdmin, getCurrentAdmin } from '../controllers/auth.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { requireAuth } from '../middlewares/requireAuth.middleware.js';
import { loginSchema } from '../validators/auth.validator.js';

export function createAuthRouter(loginLimiter) {
  const router = Router();

  router.post('/login', loginLimiter, validate(loginSchema, 'body'), loginAdmin);
  router.post('/logout', logoutAdmin);
  router.get('/me', requireAuth, getCurrentAdmin);

  return router;
}
