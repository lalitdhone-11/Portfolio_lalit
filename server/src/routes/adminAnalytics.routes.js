import { Router } from 'express';
import {
  handleAdminOverview,
  handleAdminTrends,
  handleAdminPages,
  handleAdminSources,
  handleAdminDevices,
  handleAdminBrowsers,
  handleAdminOs,
  handleGetPrivacySettings,
  handleUpdatePrivacySettings,
  handleCleanupAnalytics,
} from '../controllers/analytics.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  analyticsRangeQuerySchema,
  analyticsSettingsUpdateSchema,
} from '../validators/analytics.validator.js';

const router = Router();

router.get('/overview', validate(analyticsRangeQuerySchema, 'query'), handleAdminOverview);
router.get('/trends', validate(analyticsRangeQuerySchema, 'query'), handleAdminTrends);
router.get('/pages', validate(analyticsRangeQuerySchema, 'query'), handleAdminPages);
router.get('/sources', validate(analyticsRangeQuerySchema, 'query'), handleAdminSources);
router.get('/devices', validate(analyticsRangeQuerySchema, 'query'), handleAdminDevices);
router.get('/browsers', validate(analyticsRangeQuerySchema, 'query'), handleAdminBrowsers);
router.get('/operating-systems', validate(analyticsRangeQuerySchema, 'query'), handleAdminOs);
router.get('/privacy', handleGetPrivacySettings);
router.put('/privacy', validate(analyticsSettingsUpdateSchema, 'body'), handleUpdatePrivacySettings);
router.post('/cleanup', handleCleanupAnalytics);

export default router;
