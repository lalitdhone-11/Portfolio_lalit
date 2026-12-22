import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { SiteSettings } from '../src/models/index.js';
import { seedDatabase } from '../src/scripts/seed.js';

const TEST_DB_URI = process.env.TEST_MONGODB_URI || '';
const runDbTests = Boolean(TEST_DB_URI);

const ALLOWED_PUBLIC_KEYS = [
  'siteName',
  'developerName',
  'initials',
  'role',
  'tagline',
  'logoUrl',
  'faviconUrl',
  'profileImageUrl',
  'resumeUrl',
  'publicEmail',
  'location',
  'responseTime',
  'navItems',
  'socialLinks',
  'theme',
  'footer',
  'availability',
  'seoDefaults',
].sort();

describe.skipIf(!runDbTests)('Public GET /api/site-settings', () => {
  let app;

  beforeAll(async () => {
    await mongoose.connect(TEST_DB_URI, { serverSelectionTimeoutMS: 5000 });
    await mongoose.connection.dropDatabase();
    await SiteSettings.syncIndexes();
    app = createApp({ allowedOrigins: ['http://localhost:5173'] });
  });

  afterAll(async () => {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    }
  });

  it('returns 404 safely when settings record is missing and does not auto-create it', async () => {
    const res = await request(app).get('/api/site-settings');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Site settings not initialized');
    expect(await SiteSettings.countDocuments()).toBe(0);
  });

  it('returns seeded public settings without authentication using only allowlisted keys', async () => {
    await seedDatabase();

    const res = await request(app).get('/api/site-settings');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const { settings } = res.body;
    expect(Object.keys(settings).sort()).toEqual(ALLOWED_PUBLIC_KEYS);

    // Explicitly verify internal/private fields are excluded
    expect(settings._id).toBeUndefined();
    expect(settings.__v).toBeUndefined();
    expect(settings.key).toBeUndefined();
    expect(settings.createdAt).toBeUndefined();
    expect(settings.updatedAt).toBeUndefined();
    expect(settings.passwordHash).toBeUndefined();

    // Verify expected seeded public values
    expect(settings.siteName).toBe('[Placeholder] Developer Portfolio');
    expect(settings.publicEmail).toBe('placeholder@example.com');
    expect(Array.isArray(settings.navItems)).toBe(true);
    expect(Array.isArray(settings.socialLinks)).toBe(true);
    expect(settings.theme).toEqual({ accentColor: '#4D8EFF', mode: 'dark' });
  });

  it('excludes unexpected extra fields present directly in MongoDB', async () => {
    await SiteSettings.collection.updateOne(
      { key: 'default' },
      { $set: { internalSecretToken: 'should-never-leak', adminNotes: 'private' } }
    );

    const res = await request(app).get('/api/site-settings');
    expect(res.status).toBe(200);
    expect(res.body.settings.internalSecretToken).toBeUndefined();
    expect(res.body.settings.adminNotes).toBeUndefined();
  });

  it('keeps Admin GET/PUT /api/admin/site-settings protected', async () => {
    expect((await request(app).get('/api/admin/site-settings')).status).toBe(401);
    expect((await request(app).put('/api/admin/site-settings').send({})).status).toBe(401);
  });
});
