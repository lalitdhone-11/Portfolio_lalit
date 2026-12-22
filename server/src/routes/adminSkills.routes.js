import { Router } from 'express';
import {
  handleListAdminSkills,
  handleCreateSkill,
  handleUpdateSkill,
  handleDeleteSkill,
  handleReorderSkills,
} from '../controllers/skills.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { skillSchema } from '../validators/database.validator.js';
import { adminSkillsQuerySchema, reorderSchema } from '../validators/phase5.validator.js';

const router = Router();

router.get('/', validate(adminSkillsQuerySchema, 'query'), handleListAdminSkills);
router.patch('/reorder', validate(reorderSchema, 'body'), handleReorderSkills);
router.post('/', validate(skillSchema, 'body'), handleCreateSkill);
router.put('/:id', validate(skillSchema, 'body'), handleUpdateSkill);
router.delete('/:id', handleDeleteSkill);

export default router;
