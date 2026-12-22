import { Router } from 'express';
import {
  handleGetSiteSettings,
  handleUpdateSiteSettings,
} from '../controllers/siteSettings.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { siteSettingsSchema } from '../validators/database.validator.js';

const router = Router();

router.get('/', handleGetSiteSettings);
router.put('/', validate(siteSettingsSchema, 'body'), handleUpdateSiteSettings);

export default router;
