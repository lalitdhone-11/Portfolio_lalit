import { Router } from 'express';
import {
  handleListAdminPages,
  handleGetAdminPage,
  handleSavePageDraft,
  handlePreviewPage,
  handlePublishPage,
} from '../controllers/pages.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { strictPageDraftSchema } from '../validators/sectionRegistry.js';

const router = Router();

router.get('/', handleListAdminPages);
router.get('/:pageKey', handleGetAdminPage);
router.put('/:pageKey/draft', validate(strictPageDraftSchema, 'body'), handleSavePageDraft);
router.post('/:pageKey/preview', handlePreviewPage);
router.post('/:pageKey/publish', handlePublishPage);

export default router;
