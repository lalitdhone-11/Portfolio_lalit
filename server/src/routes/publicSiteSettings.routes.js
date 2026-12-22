import { Router } from 'express';
import { handleGetPublicSiteSettings } from '../controllers/siteSettings.controller.js';

const router = Router();

router.get('/', handleGetPublicSiteSettings);

export default router;
