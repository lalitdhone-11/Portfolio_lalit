import {
  Visitor,
  Session,
  PageView,
  AnalyticsConfig,
} from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import {
  parseCoarseUserAgent,
  sanitizeReferrer,
  classifyTrafficSource,
} from '../utils/privacy.js';

export const SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes
const DEDUP_WINDOW_MS = 2000; // 2 seconds guard against StrictMode double events

async function getOrCreateConfig() {
  return AnalyticsConfig.findOneAndUpdate(
    { key: 'default' },
    { $setOnInsert: { key: 'default', enabled: true, retentionDays: 90 } },
    { new: true, upsert: true }
  );
}

function resolveDateRange({ range = '30d', from, to } = {}) {
  const now = new Date();
  let end = new Date(now);
  let start = new Date(now);

  if (range === 'custom') {
    const parsedFrom = from ? new Date(from) : null;
    const parsedTo = to ? new Date(to) : null;
    if (!parsedFrom || Number.isNaN(parsedFrom.getTime())) {
      throw new ApiError(400, 'Valid "from" date is required for custom range');
    }
    if (!parsedTo || Number.isNaN(parsedTo.getTime())) {
      throw new ApiError(400, 'Valid "to" date is required for custom range');
    }
    start = parsedFrom;
    end = parsedTo;
    if (end < start) {
      throw new ApiError(400, '"to" date must be on or after "from" date');
    }
    // Include entire end day
    end.setUTCHours(23, 59, 59, 999);
    return { start, end };
  }

  const days = range === '7d' ? 7 : range === '90d' ? 90 : 30;
  start = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  return { start, end };
}

export async function recordConsent({ status, visitorId }, rawUserAgent = '') {
  const config = await getOrCreateConfig();

  if (status === 'rejected') {
    await AnalyticsConfig.updateOne(
      { key: 'default' },
      { $inc: { rejectedCount: 1 } }
    );
    return { status: 'rejected', trackingEnabled: false };
  }

  if (!config.enabled) {
    return { status: 'accepted', trackingEnabled: false };
  }

  const { deviceCategory, browserCategory, operatingSystemCategory } =
    parseCoarseUserAgent(rawUserAgent);
  const now = new Date();

  const existing = await Visitor.findOne({ visitorId }).select('_id consentStatus').lean();
  await Visitor.findOneAndUpdate(
    { visitorId },
    {
      $setOnInsert: {
        visitorId,
        firstVisitAt: now,
      },
      $set: {
        lastVisitAt: now,
        consentStatus: 'granted',
        deviceCategory,
        browserCategory,
        operatingSystemCategory,
      },
    },
    { upsert: true, new: true }
  );

  if (!existing || existing.consentStatus !== 'granted') {
    await AnalyticsConfig.updateOne(
      { key: 'default' },
      { $inc: { acceptedCount: 1 } }
    );
  }

  return { status: 'accepted', trackingEnabled: true };
}

export async function ensureSession({ visitorId, sessionId }, rawUserAgent = '') {
  const config = await getOrCreateConfig();
  if (!config.enabled) {
    return { recorded: false, reason: 'analytics_disabled' };
  }

  const visitor = await Visitor.findOne({ visitorId }).select('consentStatus').lean();
  if (!visitor || visitor.consentStatus !== 'granted') {
    throw new ApiError(403, 'Analytics consent is required before creating a session');
  }

  const { deviceCategory } = parseCoarseUserAgent(rawUserAgent);
  const now = new Date();

  const existingSession = await Session.findOne({ sessionId }).lean();
  if (existingSession) {
    if (existingSession.visitorId !== visitorId) {
      throw new ApiError(403, 'Session identifier does not belong to this visitor');
    }

    const inactiveMs = now.getTime() - new Date(existingSession.lastActivityAt).getTime();
    if (inactiveMs > SESSION_TIMEOUT_MS && !existingSession.endedAt) {
      await Session.updateOne(
        { sessionId, visitorId },
        { $set: { endedAt: existingSession.lastActivityAt } }
      );
      return { recorded: false, expired: true };
    }

    await Session.updateOne(
      { sessionId, visitorId },
      { $set: { lastActivityAt: now } }
    );
    return { recorded: true, created: false };
  }

  try {
    await Session.create({
      sessionId,
      visitorId,
      startedAt: now,
      lastActivityAt: now,
      pageCount: 1,
      deviceCategory,
    });
  } catch (err) {
    // Handle concurrent duplicate session creation gracefully
    if (err.code !== 11000) throw err;
  }

  await Visitor.updateOne({ visitorId }, { $set: { lastVisitAt: now } });
  return { recorded: true, created: true };
}

export async function recordPageView(
  { visitorId, sessionId, pagePath, pageTitle, referrer },
  rawUserAgent = ''
) {
  const config = await getOrCreateConfig();
  if (!config.enabled) {
    return { recorded: false, reason: 'analytics_disabled' };
  }

  const visitor = await Visitor.findOne({ visitorId }).select('consentStatus').lean();
  if (!visitor || visitor.consentStatus !== 'granted') {
    throw new ApiError(403, 'Analytics consent is required before recording page views');
  }

  const session = await Session.findOne({ sessionId }).lean();
  if (!session) {
    await ensureSession({ visitorId, sessionId }, rawUserAgent);
  } else if (session.visitorId !== visitorId) {
    throw new ApiError(403, 'Session identifier does not belong to this visitor');
  }

  const now = new Date();
  const dedupSince = new Date(now.getTime() - DEDUP_WINDOW_MS);
  const recentDuplicate = await PageView.findOne({
    visitorId,
    sessionId,
    pagePath,
    visitedAt: { $gte: dedupSince },
  })
    .select('_id')
    .lean();

  if (recentDuplicate) {
    return { recorded: false, duplicate: true };
  }

  const cleanReferrer = sanitizeReferrer(referrer);
  await PageView.create({
    visitorId,
    sessionId,
    pagePath,
    pageTitle: pageTitle || '',
    referrer: cleanReferrer,
    visitedAt: now,
  });

  await Promise.all([
    Session.updateOne(
      { sessionId, visitorId },
      { $set: { lastActivityAt: now }, $inc: { pageCount: 1 } }
    ),
    Visitor.updateOne({ visitorId }, { $set: { lastVisitAt: now } }),
  ]);

  return { recorded: true };
}

export async function withdrawConsent(visitorId) {
  const [deletedViews, deletedSessions, deletedVisitors] = await Promise.all([
    PageView.deleteMany({ visitorId }),
    Session.deleteMany({ visitorId }),
    Visitor.deleteMany({ visitorId }),
  ]);

  await getOrCreateConfig();
  await AnalyticsConfig.updateOne(
    { key: 'default' },
    { $inc: { withdrawnCount: 1 } }
  );

  return {
    withdrawn: true,
    deleted: {
      pageViews: deletedViews.deletedCount || 0,
      sessions: deletedSessions.deletedCount || 0,
      visitors: deletedVisitors.deletedCount || 0,
    },
  };
}

export async function cleanupExpiredAnalytics(overrideDays) {
  const config = await getOrCreateConfig();
  const retentionDays = overrideDays ?? config.retentionDays ?? 90;
  const cutoff = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000);

  const [deletedViews, deletedSessions, deletedVisitors] = await Promise.all([
    PageView.deleteMany({ visitedAt: { $lt: cutoff } }),
    Session.deleteMany({ lastActivityAt: { $lt: cutoff } }),
    Visitor.deleteMany({ lastVisitAt: { $lt: cutoff } }),
  ]);

  await AnalyticsConfig.updateOne(
    { key: 'default' },
    { $set: { lastCleanupAt: new Date() } }
  );

  return {
    retentionDays,
    cutoff: cutoff.toISOString(),
    deleted: {
      pageViews: deletedViews.deletedCount || 0,
      sessions: deletedSessions.deletedCount || 0,
      visitors: deletedVisitors.deletedCount || 0,
    },
  };
}

export async function getAnalyticsOverview(query) {
  const { start, end } = resolveDateRange(query);

  const [totalVisitors, uniqueVisitorIds, sessionStats, totalPageViews] = await Promise.all([
    Visitor.countDocuments({ consentStatus: 'granted', lastVisitAt: { $gte: start, $lte: end } }),
    PageView.distinct('visitorId', { visitedAt: { $gte: start, $lte: end } }),
    Session.aggregate([
      { $match: { startedAt: { $gte: start, $lte: end } } },
      {
        $project: {
          pageCount: 1,
          durationMs: {
            $max: [0, { $subtract: ['$lastActivityAt', '$startedAt'] }],
          },
        },
      },
      {
        $group: {
          _id: null,
          totalSessions: { $sum: 1 },
          avgPagesPerSession: { $avg: '$pageCount' },
          avgDurationMs: { $avg: '$durationMs' },
        },
      },
    ]),
    PageView.countDocuments({ visitedAt: { $gte: start, $lte: end } }),
  ]);

  const s = sessionStats[0] || {
    totalSessions: 0,
    avgPagesPerSession: 0,
    avgDurationMs: 0,
  };

  return {
    range: { from: start.toISOString(), to: end.toISOString() },
    totalVisitors,
    uniqueVisitors: uniqueVisitorIds.length,
    totalSessions: s.totalSessions,
    totalPageViews,
    avgPagesPerSession: Number((s.avgPagesPerSession || 0).toFixed(2)),
    avgSessionDurationSeconds: Math.round((s.avgDurationMs || 0) / 1000),
  };
}

export async function getAnalyticsTrends(query) {
  const { start, end } = resolveDateRange(query);

  const [viewsByDay, sessionsByDay] = await Promise.all([
    PageView.aggregate([
      { $match: { visitedAt: { $gte: start, $lte: end } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$visitedAt' } },
          pageViews: { $sum: 1 },
          visitorsSet: { $addToSet: '$visitorId' },
        },
      },
      {
        $project: {
          _id: 0,
          date: '$_id',
          pageViews: 1,
          visitors: { $size: '$visitorsSet' },
        },
      },
      { $sort: { date: 1 } },
    ]),
    Session.aggregate([
      { $match: { startedAt: { $gte: start, $lte: end } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$startedAt' } },
          sessions: { $sum: 1 },
        },
      },
      { $project: { _id: 0, date: '$_id', sessions: 1 } },
      { $sort: { date: 1 } },
    ]),
  ]);

  const map = new Map();
  for (const row of viewsByDay) {
    map.set(row.date, { date: row.date, visitors: row.visitors, pageViews: row.pageViews, sessions: 0 });
  }
  for (const row of sessionsByDay) {
    const existing = map.get(row.date) || { date: row.date, visitors: 0, pageViews: 0, sessions: 0 };
    existing.sessions = row.sessions;
    map.set(row.date, existing);
  }

  return [...map.values()].sort((a, b) => a.date.localeCompare(b.date));
}

export async function getTopPages(query) {
  const { start, end } = resolveDateRange(query);

  const rows = await PageView.aggregate([
    { $match: { visitedAt: { $gte: start, $lte: end } } },
    {
      $group: {
        _id: '$pagePath',
        views: { $sum: 1 },
        visitorsSet: { $addToSet: '$visitorId' },
      },
    },
    {
      $project: {
        _id: 0,
        pagePath: '$_id',
        views: 1,
        uniqueVisitors: { $size: '$visitorsSet' },
      },
    },
    { $sort: { views: -1 } },
    { $limit: 20 },
  ]);

  const totalViews = rows.reduce((sum, r) => sum + r.views, 0);
  return rows.map((row) => ({
    ...row,
    percentage: totalViews > 0 ? Number(((row.views / totalViews) * 100).toFixed(1)) : 0,
  }));
}

export async function getTrafficSources(query) {
  const { start, end } = resolveDateRange(query);

  const rows = await PageView.aggregate([
    { $match: { visitedAt: { $gte: start, $lte: end } } },
    { $group: { _id: '$referrer', count: { $sum: 1 } } },
  ]);

  const buckets = new Map([
    ['Direct', 0],
    ['Search engines', 0],
    ['External referrals', 0],
    ['Other / unknown', 0],
  ]);

  for (const row of rows) {
    const category = classifyTrafficSource(row._id);
    buckets.set(category, (buckets.get(category) || 0) + row.count);
  }

  const total = [...buckets.values()].reduce((s, v) => s + v, 0);
  return [...buckets.entries()].map(([source, count]) => ({
    source,
    count,
    percentage: total > 0 ? Number(((count / total) * 100).toFixed(1)) : 0,
  }));
}

async function getVisitorCategoryBreakdown(field, query) {
  const { start, end } = resolveDateRange(query);

  const rows = await Visitor.aggregate([
    {
      $match: {
        consentStatus: 'granted',
        lastVisitAt: { $gte: start, $lte: end },
      },
    },
    {
      $group: {
        _id: `$${field}`,
        count: { $sum: 1 },
      },
    },
    {
      $project: {
        _id: 0,
        category: { $ifNull: ['$_id', 'other'] },
        count: 1,
      },
    },
    { $sort: { count: -1 } },
  ]);

  const total = rows.reduce((s, r) => s + r.count, 0);
  return rows.map((row) => ({
    ...row,
    percentage: total > 0 ? Number(((row.count / total) * 100).toFixed(1)) : 0,
  }));
}

export const getDeviceBreakdown = (query) => getVisitorCategoryBreakdown('deviceCategory', query);
export const getBrowserBreakdown = (query) => getVisitorCategoryBreakdown('browserCategory', query);
export const getOsBreakdown = (query) => getVisitorCategoryBreakdown('operatingSystemCategory', query);

export async function getPrivacySettings() {
  const config = await getOrCreateConfig();
  const consentedVisitors = await Visitor.countDocuments({ consentStatus: 'granted' });

  return {
    enabled: Boolean(config.enabled),
    retentionDays: config.retentionDays,
    consentedVisitors,
    acceptedCount: config.acceptedCount || 0,
    rejectedCount: config.rejectedCount || 0,
    withdrawnCount: config.withdrawnCount || 0,
    lastCleanupAt: config.lastCleanupAt,
  };
}

export async function updatePrivacySettings({ enabled, retentionDays }) {
  await getOrCreateConfig();
  const updated = await AnalyticsConfig.findOneAndUpdate(
    { key: 'default' },
    { $set: { enabled, retentionDays } },
    { new: true, runValidators: true }
  ).lean();

  const consentedVisitors = await Visitor.countDocuments({ consentStatus: 'granted' });
  return {
    enabled: Boolean(updated.enabled),
    retentionDays: updated.retentionDays,
    consentedVisitors,
    acceptedCount: updated.acceptedCount || 0,
    rejectedCount: updated.rejectedCount || 0,
    withdrawnCount: updated.withdrawnCount || 0,
    lastCleanupAt: updated.lastCleanupAt,
  };
}
