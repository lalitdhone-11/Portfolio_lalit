import {
  getPublicSiteSettings,
  getSiteSettings,
  updateSiteSettings,
} from '../services/cms.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const handleGetPublicSiteSettings = asyncHandler(async (_req, res) => {
  const settings = await getPublicSiteSettings();
  res.status(200).json({ success: true, settings });
});

export const handleGetSiteSettings = asyncHandler(async (_req, res) => {
  const settings = await getSiteSettings();
  res.status(200).json({ success: true, settings });
});

export const handleUpdateSiteSettings = asyncHandler(async (req, res) => {
  const settings = await updateSiteSettings(req.body);
  res.status(200).json({ success: true, settings });
});
