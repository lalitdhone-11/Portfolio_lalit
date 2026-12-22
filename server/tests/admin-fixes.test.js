import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import crypto from 'node:crypto';
import { createApp } from '../src/app.js';
import {
  Admin,
  SiteSettings,
  Visitor,
  Session,
  PageView,
  AnalyticsConfig,
} from '../src/models/index.js';
import { seedDatabase } from '../src/scripts/seed.js';

const TEST_DB_URI = process.env.TEST_MONGODB_URI || '';
const runDbTests = Boolean(TEST_DB_URI);
const TEST_JWT_SECRET = 'test-only-admin-fixes-jwt-secret-32-chars-minimum!';
const TEST_ADMIN_EMAIL = 'admin-fixes@example.com';
const TEST_ADMIN_PASSWORD = 'AdminFixesPassword!123';

describe.skipIf(!runDbTests)('Admin Settings & Analytics regression fixes', () => {
  let app;
  let adminCookie;

  beforeAll(async () => {
    process.env.JWT_SECRET = TEST_JWT_SECRET;
    process.env.JWT_EXPIRES_IN = '1h';
    process.env.COOKIE_NAME = 'portfolio_admin_token';

    await mongoose.connect(TEST_DB_URI, { serverSelectionTimeoutMS: 5000 });
    await mongoose.connection.dropDatabase();
    await Promise.all([
      Admin.syncIndexes(),
      SiteSettings.syncIndexes(),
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

  it('handles repeated Admin navigation reads without hitting 429 rate limits', async () => {
    const readPaths = [
      '/api/admin/analytics/overview?range=7d',
      '/api/admin/analytics/trends?range=30d',
      '/api/admin/analytics/pages?range=90d',
      '/api/admin/analytics/privacy',
      '/api/admin/site-settings',
    ];

    for (let i = 0; i < 6; i += 1) {
      for (const path of readPaths) {
        const res = await request(app).get(path).set('Cookie', adminCookie);
        expect(res.status).toBe(200);
      }
    }
  });

  it('returns single-day analytics point cleanly for trends chart', async () => {
    const visitorId = crypto.randomUUID();
    const sessionId = crypto.randomUUID();

    await request(app).post('/api/analytics/consent').send({ status: 'accepted', visitorId });
    await request(app).post('/api/analytics/session').send({ visitorId, sessionId });
    await request(app)
      .post('/api/analytics/pageview')
      .send({ visitorId, sessionId, pagePath: '/', pageTitle: 'Home' });

    const res = await request(app)
      .get('/api/admin/analytics/trends?range=7d')
      .set('Cookie', adminCookie);

    expect(res.status).toBe(200);
    expect(res.body.trends).toHaveLength(1);
    expect(res.body.trends[0].pageViews).toBe(1);
    expect(res.body.trends[0].visitors).toBe(1);
  });

  it('rejects invalid privacy retention settings without corrupting stored config', async () => {
    const bad = await request(app)
      .put('/api/admin/analytics/privacy')
      .set('Cookie', adminCookie)
      .send({ enabled: true, retentionDays: 3 });

    expect(bad.status).toBe(400);

    const current = await request(app)
      .get('/api/admin/analytics/privacy')
      .set('Cookie', adminCookie);
    expect(current.status).toBe(200);
    expect(current.body.privacy.retentionDays).toBe(90);
  });

  it('persists updated navItems, socialLinks, availability toggle, and theme accent', async () => {
    const payload = {
      siteName: 'Lalit Dhone',
      developerName: 'Lalit Dhone',
      initials: 'LD',
      publicEmail: 'lalitdhone11@gmail.com',
      navItems: [
        { label: 'Home', to: '/' },
        { label: 'Projects', to: '/projects' },
      ],
      socialLinks: [
        { label: 'GitHub', url: 'https://github.com/lalitdhone-11', icon: 'code' },
        { label: 'LinkedIn', url: 'https://linkedin.com/in/lalit-dhone', icon: 'work' },
      ],
      availability: { label: 'Open to Opportunities', active: false },
      theme: { accentColor: '#34D399', mode: 'dark' },
    };

    const putRes = await request(app)
      .put('/api/admin/site-settings')
      .set('Cookie', adminCookie)
      .send(payload);
    expect(putRes.status).toBe(200);

    const pubRes = await request(app).get('/api/site-settings');
    expect(pubRes.status).toBe(200);
    expect(pubRes.body.settings.navItems).toHaveLength(2);
    expect(pubRes.body.settings.socialLinks).toHaveLength(2);
    expect(pubRes.body.settings.availability.active).toBe(false);
    expect(pubRes.body.settings.theme.accentColor).toBe('#34D399');
  });
});
