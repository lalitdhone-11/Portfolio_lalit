import {
  listAdminPages,
  getAdminPage,
  savePageDraft,
  buildPagePreview,
  publishPage,
  getPublicPublishedPage,
} from '../services/cms.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const handleListAdminPages = asyncHandler(async (_req, res) => {
  const pages = await listAdminPages();
  res.status(200).json({ success: true, pages });
});

export const handleGetAdminPage = asyncHandler(async (req, res) => {
  const page = await getAdminPage(req.params.pageKey);
  res.status(200).json({ success: true, page });
});

export const handleSavePageDraft = asyncHandler(async (req, res) => {
  const page = await savePageDraft(req.params.pageKey, req.body);
  res.status(200).json({ success: true, page });
});

export const handlePreviewPage = asyncHandler(async (req, res) => {
  const hasOverride = req.body && Object.keys(req.body).length > 0;
  const preview = await buildPagePreview(req.params.pageKey, hasOverride ? req.body : undefined);
  res.status(200).json({ success: true, preview });
});

export const handlePublishPage = asyncHandler(async (req, res) => {
  const page = await publishPage(req.params.pageKey);
  res.status(200).json({ success: true, page });
});

export const handleGetPublicPage = asyncHandler(async (req, res) => {
  const page = await getPublicPublishedPage(req.params.pageKey);
  res.status(200).json({ success: true, page });
});
