import { Router } from 'express';
import {
  handleConsent,
  handleSession,
  handlePageView,
  handleWithdraw,
} from '../controllers/analytics.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  consentEventSchema,
  sessionEventSchema,
  pageViewEventSchema,
  withdrawConsentSchema,
} from '../validators/analytics.validator.js';

export function createPublicAnalyticsRouter(analyticsLimiter) {
  const router = Router();

  router.use(analyticsLimiter);
  router.post('/consent', validate(consentEventSchema, 'body'), handleConsent);
  router.post('/session', validate(sessionEventSchema, 'body'), handleSession);
  router.post('/pageview', validate(pageViewEventSchema, 'body'), handlePageView);
  router.post('/withdraw', validate(withdrawConsentSchema, 'body'), handleWithdraw);

  return router;
}
