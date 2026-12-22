import {
  listAdminProjects,
  getAdminProjectById,
  createProject,
  updateProject,
  deleteProject,
  setProjectPublication,
  setProjectFeatured,
  reorderProjects,
  listPublicProjects,
  getPublicProjectBySlug,
} from '../services/projects.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const handleListAdminProjects = asyncHandler(async (req, res) => {
  const result = await listAdminProjects(req.query);
  res.status(200).json({ success: true, ...result });
});

export const handleGetAdminProject = asyncHandler(async (req, res) => {
  const project = await getAdminProjectById(req.params.id);
  res.status(200).json({ success: true, project });
});

export const handleCreateProject = asyncHandler(async (req, res) => {
  const project = await createProject(req.body);
  res.status(201).json({ success: true, project });
});

export const handleUpdateProject = asyncHandler(async (req, res) => {
  const project = await updateProject(req.params.id, req.body);
  res.status(200).json({ success: true, project });
});

export const handleDeleteProject = asyncHandler(async (req, res) => {
  const result = await deleteProject(req.params.id);
  res.status(200).json({ success: true, ...result });
});

export const handleSetProjectPublication = asyncHandler(async (req, res) => {
  const project = await setProjectPublication(req.params.id, req.body.publicationStatus);
  res.status(200).json({ success: true, project });
});

export const handleSetProjectFeatured = asyncHandler(async (req, res) => {
  const project = await setProjectFeatured(req.params.id, req.body.featured);
  res.status(200).json({ success: true, project });
});

export const handleReorderProjects = asyncHandler(async (req, res) => {
  const projects = await reorderProjects(req.body.items);
  res.status(200).json({ success: true, projects });
});

export const handleListPublicProjects = asyncHandler(async (req, res) => {
  const result = await listPublicProjects(req.query);
  res.status(200).json({ success: true, ...result });
});

export const handleGetPublicProjectBySlug = asyncHandler(async (req, res) => {
  const project = await getPublicProjectBySlug(req.params.slug);
  res.status(200).json({ success: true, project });
});
