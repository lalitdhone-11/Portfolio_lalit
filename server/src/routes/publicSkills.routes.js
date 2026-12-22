import { Router } from 'express';
import { handleListPublicSkills } from '../controllers/skills.controller.js';

const router = Router();

router.get('/', handleListPublicSkills);

export default router;
