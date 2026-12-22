import {
  recordConsent,
  ensureSession,
  recordPageView,
  withdrawConsent,
  cleanupExpiredAnalytics,
  getAnalyticsOverview,
  getAnalyticsTrends,
  getTopPages,
  getTrafficSources,
  getDeviceBreakdown,
  getBrowserBreakdown,
  getOsBreakdown,
  getPrivacySettings,
  updatePrivacySettings,
} from '../services/analytics.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const handleConsent = asyncHandler(async (req, res) => {
  const result = await recordConsent(req.body, req.headers['user-agent']);
  res.status(200).json({ success: true, ...result });
});

export const handleSession = asyncHandler(async (req, res) => {
  const result = await ensureSession(req.body, req.headers['user-agent']);
  res.status(200).json({ success: true, ...result });
});

export const handlePageView = asyncHandler(async (req, res) => {
  const result = await recordPageView(req.body, req.headers['user-agent']);
  res.status(200).json({ success: true, ...result });
});

export const handleWithdraw = asyncHandler(async (req, res) => {
  const result = await withdrawConsent(req.body.visitorId);
  res.status(200).json({ success: true, ...result });
});

export const handleAdminOverview = asyncHandler(async (req, res) => {
  const overview = await getAnalyticsOverview(req.query);
  res.status(200).json({ success: true, overview });
});

export const handleAdminTrends = asyncHandler(async (req, res) => {
  const trends = await getAnalyticsTrends(req.query);
  res.status(200).json({ success: true, trends });
});

export const handleAdminPages = asyncHandler(async (req, res) => {
  const pages = await getTopPages(req.query);
  res.status(200).json({ success: true, pages });
});

export const handleAdminSources = asyncHandler(async (req, res) => {
  const sources = await getTrafficSources(req.query);
  res.status(200).json({ success: true, sources });
});

export const handleAdminDevices = asyncHandler(async (req, res) => {
  const devices = await getDeviceBreakdown(req.query);
  res.status(200).json({ success: true, devices });
});

export const handleAdminBrowsers = asyncHandler(async (req, res) => {
  const browsers = await getBrowserBreakdown(req.query);
  res.status(200).json({ success: true, browsers });
});

export const handleAdminOs = asyncHandler(async (req, res) => {
  const operatingSystems = await getOsBreakdown(req.query);
  res.status(200).json({ success: true, operatingSystems });
});

export const handleGetPrivacySettings = asyncHandler(async (_req, res) => {
  const privacy = await getPrivacySettings();
  res.status(200).json({ success: true, privacy });
});

export const handleUpdatePrivacySettings = asyncHandler(async (req, res) => {
  const privacy = await updatePrivacySettings(req.body);
  res.status(200).json({ success: true, privacy });
});

export const handleCleanupAnalytics = asyncHandler(async (_req, res) => {
  const result = await cleanupExpiredAnalytics();
  res.status(200).json({ success: true, ...result });
});
