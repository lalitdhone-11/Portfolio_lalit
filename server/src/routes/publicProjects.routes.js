import { Router } from 'express';
import {
  handleListPublicProjects,
  handleGetPublicProjectBySlug,
} from '../controllers/projects.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { publicProjectsQuerySchema } from '../validators/phase5.validator.js';

const router = Router();

router.get('/', validate(publicProjectsQuerySchema, 'query'), handleListPublicProjects);
router.get('/:slug', handleGetPublicProjectBySlug);

export default router;
