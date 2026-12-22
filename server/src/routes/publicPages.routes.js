import { Router } from 'express';
import { handleGetPublicPage } from '../controllers/pages.controller.js';

const router = Router();

router.get('/:pageKey', handleGetPublicPage);

export default router;
