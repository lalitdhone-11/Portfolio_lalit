import { Router } from 'express';
import healthRoutes from './health.routes.js';
import publicPagesRoutes from './publicPages.routes.js';
import publicSiteSettingsRoutes from './publicSiteSettings.routes.js';
import publicProjectsRoutes from './publicProjects.routes.js';
import publicSkillsRoutes from './publicSkills.routes.js';
import { createContactRouter } from './contact.routes.js';
import { createPublicAnalyticsRouter } from './publicAnalytics.routes.js';
import { createAuthRouter } from './auth.routes.js';
import adminPagesRoutes from './adminPages.routes.js';
import siteSettingsRoutes from './siteSettings.routes.js';
import mediaRoutes from './media.routes.js';
import adminProjectsRoutes from './adminProjects.routes.js';
import adminSkillsRoutes from './adminSkills.routes.js';
import adminMessagesRoutes from './adminMessages.routes.js';
import adminAnalyticsRoutes from './adminAnalytics.routes.js';
import { requireAuth } from '../middlewares/requireAuth.middleware.js';
import {
  loginRateLimiter as defaultLoginLimiter,
  contactRateLimiter as defaultContactLimiter,
  analyticsRateLimiter as defaultAnalyticsLimiter,
  adminReadRateLimiter as defaultAdminReadLimiter,
} from '../middlewares/rateLimit.middleware.js';

export function createApiRouter({
  loginLimiter = defaultLoginLimiter,
  contactLimiter = defaultContactLimiter,
  analyticsLimiter = defaultAnalyticsLimiter,
  adminReadLimiter = defaultAdminReadLimiter,
} = {}) {
  const router = Router();

  // Public routes
  router.use('/', healthRoutes);
  router.use('/pages', publicPagesRoutes);
  router.use('/site-settings', publicSiteSettingsRoutes);
  router.use('/projects', publicProjectsRoutes);
  router.use('/skills', publicSkillsRoutes);
  router.use('/contact', createContactRouter(contactLimiter));
  router.use('/analytics', createPublicAnalyticsRouter(analyticsLimiter));

  // Admin authentication routes (login/logout public, /me protected inside)
  router.use('/admin/auth', createAuthRouter(loginLimiter));

  // Protected admin routes — every route below requires a valid HttpOnly JWT session
  router.use('/admin/pages', requireAuth, adminReadLimiter, adminPagesRoutes);
  router.use('/admin/site-settings', requireAuth, adminReadLimiter, siteSettingsRoutes);
  router.use('/admin/media', requireAuth, adminReadLimiter, mediaRoutes);
  router.use('/admin/projects', requireAuth, adminReadLimiter, adminProjectsRoutes);
  router.use('/admin/skills', requireAuth, adminReadLimiter, adminSkillsRoutes);
  router.use('/admin/messages', requireAuth, adminReadLimiter, adminMessagesRoutes);
  router.use('/admin/analytics', requireAuth, adminReadLimiter, adminAnalyticsRoutes);

  return router;
}

export default createApiRouter();
