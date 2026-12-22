import { Router } from 'express';
import { handleUploadMedia, handleDeleteMedia } from '../controllers/media.controller.js';
import { uploadSingleMedia } from '../middlewares/upload.middleware.js';

const router = Router();

router.post('/', uploadSingleMedia, handleUploadMedia);
router.delete('/:id', handleDeleteMedia);

export default router;
