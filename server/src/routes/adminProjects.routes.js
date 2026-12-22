import { Router } from 'express';
import {
  handleListAdminProjects,
  handleGetAdminProject,
  handleCreateProject,
  handleUpdateProject,
  handleDeleteProject,
  handleSetProjectPublication,
  handleSetProjectFeatured,
  handleReorderProjects,
} from '../controllers/projects.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { projectSchema } from '../validators/database.validator.js';
import {
  adminProjectsQuerySchema,
  projectPublishSchema,
  projectFeatureSchema,
  reorderSchema,
} from '../validators/phase5.validator.js';

const router = Router();

router.get('/', validate(adminProjectsQuerySchema, 'query'), handleListAdminProjects);
router.patch('/reorder', validate(reorderSchema, 'body'), handleReorderProjects);
router.get('/:id', handleGetAdminProject);
router.post('/', validate(projectSchema, 'body'), handleCreateProject);
router.put('/:id', validate(projectSchema, 'body'), handleUpdateProject);
router.delete('/:id', handleDeleteProject);
router.patch('/:id/publish', validate(projectPublishSchema, 'body'), handleSetProjectPublication);
router.patch('/:id/feature', validate(projectFeatureSchema, 'body'), handleSetProjectFeatured);

export default router;
