import {
  listAdminSkills,
  listPublicSkills,
  createSkill,
  updateSkill,
  deleteSkill,
  reorderSkills,
} from '../services/skills.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const handleListAdminSkills = asyncHandler(async (req, res) => {
  const skills = await listAdminSkills(req.query);
  res.status(200).json({ success: true, skills });
});

export const handleListPublicSkills = asyncHandler(async (_req, res) => {
  const skills = await listPublicSkills();
  res.status(200).json({ success: true, skills });
});

export const handleCreateSkill = asyncHandler(async (req, res) => {
  const skill = await createSkill(req.body);
  res.status(201).json({ success: true, skill });
});

export const handleUpdateSkill = asyncHandler(async (req, res) => {
  const skill = await updateSkill(req.params.id, req.body);
  res.status(200).json({ success: true, skill });
});

export const handleDeleteSkill = asyncHandler(async (req, res) => {
  const result = await deleteSkill(req.params.id);
  res.status(200).json({ success: true, ...result });
});

export const handleReorderSkills = asyncHandler(async (req, res) => {
  const skills = await reorderSkills(req.body.items);
  res.status(200).json({ success: true, skills });
});
