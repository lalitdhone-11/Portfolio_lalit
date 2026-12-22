import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import crypto from 'node:crypto';
import { createApp } from '../src/app.js';
import {
  Admin,
  Visitor,
  Session,
  PageView,
  AnalyticsConfig,
} from '../src/models/index.js';
import { seedDatabase } from '../src/scripts/seed.js';
import { sanitizeReferrer, parseCoarseUserAgent } from '../src/utils/privacy.js';
import { cleanupExpiredAnalytics } from '../src/services/analytics.service.js';

const TEST_DB_URI = process.env.TEST_MONGODB_URI || '';
const runDbTests = Boolean(TEST_DB_URI);
const TEST_JWT_SECRET = 'test-only-phase8-secret-jwt-key-32-chars-minimum!';
const TEST_ADMIN_EMAIL = 'phase8-admin@example.com';
const TEST_ADMIN_PASSWORD = 'Phase8StrongPassword!123';

describe('Privacy helpers (unit)', () => {
  it('strips query parameters, fragments, and paths from referrers', () => {
    expect(sanitizeReferrer('https://www.google.com/search?q=secret&token=123#frag')).toBe(
      'google.com'
    );
    expect(sanitizeReferrer('https://github.com/user/repo?ref=private')).toBe('github.com');
    expect(sanitizeReferrer('')).toBe('direct');
    expect(sanitizeReferrer('javascript:alert(1)')).toBe('other');
  });

  it('parses user-agent into coarse categories only', () => {
    const mobile = parseCoarseUserAgent(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1'
    );
    expect(mobile.deviceCategory).toBe('mobile');
    expect(mobile.browserCategory).toBe('Safari');
    expect(mobile.operatingSystemCategory).toBe('iOS');
  });
});

describe.skipIf(!runDbTests)('Phase 8: Privacy-First Visitor Analytics & Consent', () => {
  let app;
  let adminCookie;
  const visitorId = crypto.randomUUID();
  const sessionId = crypto.randomUUID();
  const unconsentedId = crypto.randomUUID();

  beforeAll(async () => {
    process.env.JWT_SECRET = TEST_JWT_SECRET;
    process.env.JWT_EXPIRES_IN = '1h';
    process.env.COOKIE_NAME = 'portfolio_admin_token';

    await mongoose.connect(TEST_DB_URI, { serverSelectionTimeoutMS: 5000 });
    await mongoose.connection.dropDatabase();
    await Promise.all([
      Admin.syncIndexes(),
      Visitor.syncIndexes(),
      Session.syncIndexes(),
      PageView.syncIndexes(),
      AnalyticsConfig.syncIndexes(),
    ]);

    await seedDatabase({
      adminEmail: TEST_ADMIN_EMAIL,
      adminPassword: TEST_ADMIN_PASSWORD,
    });

    app = createApp({ allowedOrigins: ['http://localhost:5173'] });
    const loginRes = await request(app)
      .post('/api/admin/auth/login')
      .send({ email: TEST_ADMIN_EMAIL, password: TEST_ADMIN_PASSWORD });
    adminCookie = loginRes.headers['set-cookie'][0].split(';')[0];
  });

  afterAll(async () => {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    }
  });

  it('blocks unauthorized access to all Admin analytics endpoints', async () => {
    for (const path of [
      '/api/admin/analytics/overview',
      '/api/admin/analytics/trends',
      '/api/admin/analytics/pages',
      '/api/admin/analytics/sources',
      '/api/admin/analytics/devices',
      '/api/admin/analytics/browsers',
      '/api/admin/analytics/operating-systems',
      '/api/admin/analytics/privacy',
    ]) {
      expect((await request(app).get(path)).status).toBe(401);
    }
  });

  it('handles empty datasets gracefully', async () => {
    const res = await request(app)
      .get('/api/admin/analytics/overview?range=7d')
      .set('Cookie', adminCookie);
    expect(res.status).toBe(200);
    expect(res.body.overview.totalVisitors).toBe(0);
    expect(res.body.overview.totalPageViews).toBe(0);
    expect(res.body.overview.totalSessions).toBe(0);
  });

  it('rejects consent without creating any visitor/session/pageview docs', async () => {
    const res = await request(app)
      .post('/api/analytics/consent')
      .send({ status: 'rejected' });
    expect(res.status).toBe(200);
    expect(res.body.trackingEnabled).toBe(false);
    expect(await Visitor.countDocuments()).toBe(0);
    expect(await Session.countDocuments()).toBe(0);
    expect(await PageView.countDocuments()).toBe(0);
  });

  it('blocks sessions and pageviews without explicit consent', async () => {
    const sess = await request(app)
      .post('/api/analytics/session')
      .send({ visitorId: unconsentedId, sessionId: crypto.randomUUID() });
    expect(sess.status).toBe(403);

    const view = await request(app)
      .post('/api/analytics/pageview')
      .send({
        visitorId: unconsentedId,
        sessionId: crypto.randomUUID(),
        pagePath: '/',
      });
    expect(view.status).toBe(403);
  });

  it('accepts consent, creates session, records sanitized pageviews, excludes /admin, deduplicates', async () => {
    const consentRes = await request(app)
      .post('/api/analytics/consent')
      .set('User-Agent', 'Mozilla/5.0 (Windows NT 10.0) Chrome/120.0')
      .send({ status: 'accepted', visitorId });
    expect(consentRes.status).toBe(200);
    expect(consentRes.body.trackingEnabled).toBe(true);

    // Ensure no raw UA, IP, or fingerprint stored
    const storedVisitor = await Visitor.findOne({ visitorId }).lean();
    expect(storedVisitor).toBeTruthy();
    expect(storedVisitor.ipAddress).toBeUndefined();
    expect(storedVisitor.userAgent).toBeUndefined();
    expect(storedVisitor.fingerprint).toBeUndefined();
    expect(storedVisitor.deviceCategory).toBe('desktop');

    // Reject invalid admin paths
    const badPath = await request(app)
      .post('/api/analytics/pageview')
      .send({ visitorId, sessionId, pagePath: '/admin/dashboard' });
    expect(badPath.status).toBe(400);

    // Record session
    const sessRes = await request(app)
      .post('/api/analytics/session')
      .send({ visitorId, sessionId });
    expect(sessRes.status).toBe(200);

    // Record pageview with sensitive referrer query params
    const pv1 = await request(app)
      .post('/api/analytics/pageview')
      .send({
        visitorId,
        sessionId,
        pagePath: '/projects?token=secret#top',
        pageTitle: 'Projects',
        referrer: 'https://www.google.com/search?q=private-query',
      });
    expect(pv1.status).toBe(200);
    expect(pv1.body.recorded).toBe(true);

    // Duplicate within 2s (StrictMode guard)
    const pvDup = await request(app)
      .post('/api/analytics/pageview')
      .send({ visitorId, sessionId, pagePath: '/projects', pageTitle: 'Projects' });
    expect(pvDup.status).toBe(200);
    expect(pvDup.body.duplicate).toBe(true);

    const savedPv = await PageView.findOne({ visitorId }).lean();
    expect(savedPv.pagePath).toBe('/projects');
    expect(savedPv.referrer).toBe('google.com');
  });

  it('returns aggregated Admin analytics without exposing individual visitor IDs', async () => {
    const overview = await request(app)
      .get('/api/admin/analytics/overview?range=30d')
      .set('Cookie', adminCookie);
    expect(overview.status).toBe(200);
    expect(overview.body.overview.totalVisitors).toBe(1);
    expect(overview.body.overview.totalPageViews).toBe(1);
    expect(JSON.stringify(overview.body)).not.toContain(visitorId);

    const pages = await request(app)
      .get('/api/admin/analytics/pages?range=30d')
      .set('Cookie', adminCookie);
    expect(pages.status).toBe(200);
    expect(pages.body.pages[0].pagePath).toBe('/projects');
    expect(JSON.stringify(pages.body)).not.toContain(visitorId);

    const sources = await request(app)
      .get('/api/admin/analytics/sources?range=30d')
      .set('Cookie', adminCookie);
    expect(sources.status).toBe(200);
    expect(sources.body.sources.find((s) => s.source === 'Search engines').count).toBe(1);
  });

  it('updates privacy retention settings and cleans up expired records', async () => {
    const upd = await request(app)
      .put('/api/admin/analytics/privacy')
      .set('Cookie', adminCookie)
      .send({ enabled: true, retentionDays: 30 });
    expect(upd.status).toBe(200);
    expect(upd.body.privacy.retentionDays).toBe(30);

    // Insert an old record (60 days old)
    const oldVisitorId = crypto.randomUUID();
    const oldDate = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);
    await Visitor.create({
      visitorId: oldVisitorId,
      firstVisitAt: oldDate,
      lastVisitAt: oldDate,
      consentStatus: 'granted',
    });

    const cleaned = await cleanupExpiredAnalytics(30);
    expect(cleaned.deleted.visitors).toBe(1);
    expect(await Visitor.findOne({ visitorId: oldVisitorId })).toBeNull();
    expect(await Visitor.findOne({ visitorId })).not.toBeNull();
  });

  it('deletes all visitor records on consent withdrawal without touching other visitors', async () => {
    const res = await request(app)
      .post('/api/analytics/withdraw')
      .send({ visitorId });
    expect(res.status).toBe(200);
    expect(res.body.withdrawn).toBe(true);
    expect(res.body.deleted.visitors).toBe(1);
    expect(res.body.deleted.sessions).toBe(1);
    expect(res.body.deleted.pageViews).toBe(1);

    expect(await Visitor.countDocuments({ visitorId })).toBe(0);
    expect(await Session.countDocuments({ visitorId })).toBe(0);
    expect(await PageView.countDocuments({ visitorId })).toBe(0);
  });
});
