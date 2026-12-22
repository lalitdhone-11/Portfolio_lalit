import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { createApp } from '../src/app.js';
import { createLoginRateLimiter } from '../src/middlewares/rateLimit.middleware.js';
import { Admin, Page, SiteSettings } from '../src/models/index.js';
import { seedDatabase } from '../src/scripts/seed.js';

const TEST_DB_URI = process.env.TEST_MONGODB_URI || '';
const runDbTests = Boolean(TEST_DB_URI);
const TEST_JWT_SECRET = 'test-only-super-secret-jwt-key-32-chars-minimum!';
const TEST_ADMIN_EMAIL = 'phase4-admin@example.com';
const TEST_ADMIN_PASSWORD = 'Phase4StrongPassword!123';

describe.skipIf(!runDbTests)('Phase 4: Admin Auth, Core CMS, Site Settings & Media', () => {
  let app;
  let adminCookie;
  let adminDoc;

  beforeAll(async () => {
    process.env.JWT_SECRET = TEST_JWT_SECRET;
    process.env.JWT_EXPIRES_IN = '1h';
    process.env.COOKIE_NAME = 'portfolio_admin_token';

    await mongoose.connect(TEST_DB_URI, { serverSelectionTimeoutMS: 5000 });
    await mongoose.connection.dropDatabase();
    await Promise.all([
      Admin.syncIndexes(),
      Page.syncIndexes(),
      SiteSettings.syncIndexes(),
    ]);

    await seedDatabase({
      adminEmail: TEST_ADMIN_EMAIL,
      adminPassword: TEST_ADMIN_PASSWORD,
    });
    adminDoc = await Admin.findOne({ email: TEST_ADMIN_EMAIL });

    app = createApp({ allowedOrigins: ['http://localhost:5173'] });
  });

  afterAll(async () => {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    }
  });

  describe('Admin Authentication', () => {
    it('rejects missing credentials with 400', async () => {
      const res = await request(app).post('/api/admin/auth/login').send({});
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('returns identical 401 message for unknown email and wrong password', async () => {
      const unknownRes = await request(app)
        .post('/api/admin/auth/login')
        .send({ email: 'nobody@example.com', password: 'WrongPassword123' });

      const wrongPassRes = await request(app)
        .post('/api/admin/auth/login')
        .send({ email: TEST_ADMIN_EMAIL, password: 'WrongPassword123' });

      expect(unknownRes.status).toBe(401);
      expect(wrongPassRes.status).toBe(401);
      expect(unknownRes.body.message).toBe(wrongPassRes.body.message);
    });

    it('authenticates valid credentials, sets HttpOnly SameSite=Lax cookie, and hides passwordHash', async () => {
      const res = await request(app)
        .post('/api/admin/auth/login')
        .send({ email: TEST_ADMIN_EMAIL, password: TEST_ADMIN_PASSWORD });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.admin.email).toBe(TEST_ADMIN_EMAIL);
      expect(res.body.admin.passwordHash).toBeUndefined();

      const setCookie = res.headers['set-cookie']?.[0] || '';
      expect(setCookie).toContain('portfolio_admin_token=');
      expect(setCookie.toLowerCase()).toContain('httponly');
      expect(setCookie.toLowerCase()).toContain('samesite=lax');
      adminCookie = setCookie.split(';')[0];
    });

    it('returns current admin on GET /api/admin/auth/me with valid cookie', async () => {
      const res = await request(app)
        .get('/api/admin/auth/me')
        .set('Cookie', adminCookie);

      expect(res.status).toBe(200);
      expect(res.body.admin.email).toBe(TEST_ADMIN_EMAIL);
      expect(res.body.admin.passwordHash).toBeUndefined();
    });

    it('rejects missing, invalid, and expired JWT cookies with 401', async () => {
      const missingRes = await request(app).get('/api/admin/auth/me');
      expect(missingRes.status).toBe(401);

      const invalidRes = await request(app)
        .get('/api/admin/auth/me')
        .set('Cookie', 'portfolio_admin_token=not.a.valid.jwt');
      expect(invalidRes.status).toBe(401);

      const expiredToken = jwt.sign(
        { sub: String(adminDoc._id), email: adminDoc.email, role: adminDoc.role },
        TEST_JWT_SECRET,
        { expiresIn: -10 }
      );
      const expiredRes = await request(app)
        .get('/api/admin/auth/me')
        .set('Cookie', `portfolio_admin_token=${expiredToken}`);
      expect(expiredRes.status).toBe(401);
      expect(expiredRes.body.message).toMatch(/expired/i);
    });

    it('enforces login rate limiting', async () => {
      const limitedApp = createApp({
        allowedOrigins: ['http://localhost:5173'],
        loginLimiter: createLoginRateLimiter({ windowMs: 60000, max: 2 }),
      });

      await request(limitedApp).post('/api/admin/auth/login').send({ email: 'a@b.com', password: 'x' });
      await request(limitedApp).post('/api/admin/auth/login').send({ email: 'a@b.com', password: 'x' });
      const blocked = await request(limitedApp)
        .post('/api/admin/auth/login')
        .send({ email: 'a@b.com', password: 'x' });

      expect(blocked.status).toBe(429);
    });

    it('clears cookie on logout', async () => {
      const res = await request(app).post('/api/admin/auth/logout');
      expect(res.status).toBe(200);
      const setCookie = res.headers['set-cookie']?.[0] || '';
      expect(setCookie).toContain('portfolio_admin_token=;');
    });

    it('stores bcrypt-hashed password in DB (never plaintext)', async () => {
      const record = await Admin.findOne({ email: TEST_ADMIN_EMAIL }).select('+passwordHash');
      expect(record.passwordHash).not.toBe(TEST_ADMIN_PASSWORD);
      expect(await bcrypt.compare(TEST_ADMIN_PASSWORD, record.passwordHash)).toBe(true);
    });
  });

  describe('Core CMS Pages (Draft → Preview → Atomic Publish)', () => {
    it('blocks unauthenticated access to admin CMS routes', async () => {
      expect((await request(app).get('/api/admin/pages')).status).toBe(401);
      expect((await request(app).get('/api/admin/pages/home')).status).toBe(401);
      expect((await request(app).put('/api/admin/pages/home/draft').send({})).status).toBe(401);
      expect((await request(app).post('/api/admin/pages/home/publish')).status).toBe(401);
    });

    it('lists all 5 manageable pages', async () => {
      const res = await request(app)
        .get('/api/admin/pages')
        .set('Cookie', adminCookie);

      expect(res.status).toBe(200);
      expect(res.body.pages).toHaveLength(5);
      expect(res.body.pages[0]).toHaveProperty('publicationStatus');
      expect(res.body.pages[0]).toHaveProperty('updatedAt');
    });

    it('returns draft and published snapshots for GET /api/admin/pages/:pageKey', async () => {
      const res = await request(app)
        .get('/api/admin/pages/home')
        .set('Cookie', adminCookie);

      expect(res.status).toBe(200);
      expect(res.body.page.draft).toBeDefined();
      expect(res.body.page.published).toBeDefined();
      expect(res.body.page.publishedVersion).toBe(1);
    });

    it('rejects unknown pageKey with 404', async () => {
      const adminRes = await request(app)
        .get('/api/admin/pages/nonexistent')
        .set('Cookie', adminCookie);
      expect(adminRes.status).toBe(404);

      const pubRes = await request(app).get('/api/pages/nonexistent');
      expect(pubRes.status).toBe(404);
    });

    it('rejects invalid section types, script tags, and javascript: URLs in draft save', async () => {
      const badType = await request(app)
        .put('/api/admin/pages/home/draft')
        .set('Cookie', adminCookie)
        .send({
          title: 'Home Page',
          sections: [
            { sectionKey: 'bad', sectionType: 'rawHtml', label: 'Bad', order: 1, content: {} },
          ],
        });
      expect(badType.status).toBe(400);

      const badScript = await request(app)
        .put('/api/admin/pages/home/draft')
        .set('Cookie', adminCookie)
        .send({
          title: 'Home Page',
          sections: [
            {
              sectionKey: 'home-hero',
              sectionType: 'hero',
              label: 'Hero',
              order: 1,
              content: { heading: '<script>alert(1)</script>' },
            },
          ],
        });
      expect(badScript.status).toBe(400);

      const badUrl = await request(app)
        .put('/api/admin/pages/home/draft')
        .set('Cookie', adminCookie)
        .send({
          title: 'Home Page',
          sections: [
            {
              sectionKey: 'home-hero',
              sectionType: 'hero',
              label: 'Hero',
              order: 1,
              content: {
                heading: 'Safe Heading',
                primaryCta: { label: 'Click', url: 'javascript:alert(1)' },
              },
            },
          ],
        });
      expect(badUrl.status).toBe(400);
    });

    it('saves draft without modifying published, previews draft, then publishes atomically with hidden section filtering', async () => {
      const draftPayload = {
        title: 'Home Page Updated',
        seo: {
          metaTitle: 'Updated Home Title',
          metaDescription: 'Updated meta description.',
          ogImage: '',
        },
        sections: [
          {
            sectionKey: 'home-hero',
            sectionType: 'hero',
            label: 'Hero Section',
            order: 1,
            isVisible: true,
            content: {
              eyebrow: 'Updated Eyebrow',
              heading: 'New Draft Heading Only',
              subheading: 'Saved in draft first.',
              primaryCta: { label: 'Projects', url: '/projects' },
            },
          },
          {
            sectionKey: 'home-hidden',
            sectionType: 'textBlock',
            label: 'Hidden Block',
            order: 2,
            isVisible: false,
            content: {
              heading: 'Should Never Appear Publicly',
              body: 'Hidden from public API.',
            },
          },
        ],
      };

      // 1. Save draft
      const saveRes = await request(app)
        .put('/api/admin/pages/home/draft')
        .set('Cookie', adminCookie)
        .send(draftPayload);
      expect(saveRes.status).toBe(200);
      expect(saveRes.body.page.publicationStatus).toBe('has_unpublished_changes');

      // 2. Verify public API still serves v1 published content (draft isolation)
      const pubBefore = await request(app).get('/api/pages/home');
      expect(pubBefore.status).toBe(200);
      expect(pubBefore.body.page.publishedVersion).toBe(1);
      expect(pubBefore.body.page.sections[0].content.heading).not.toBe('New Draft Heading Only');
      expect(pubBefore.body.page.draft).toBeUndefined();

      // 3. Preview draft (authenticated, hides invisible sections, does not publish)
      const previewRes = await request(app)
        .post('/api/admin/pages/home/preview')
        .set('Cookie', adminCookie)
        .send({});
      expect(previewRes.status).toBe(200);
      expect(previewRes.body.preview.preview).toBe(true);
      expect(previewRes.body.preview.sections).toHaveLength(1);
      expect(previewRes.body.preview.sections[0].content.heading).toBe('New Draft Heading Only');

      // 4. Publish atomically
      const pubRes = await request(app)
        .post('/api/admin/pages/home/publish')
        .set('Cookie', adminCookie);
      expect(pubRes.status).toBe(200);
      expect(pubRes.body.page.publicationStatus).toBe('published');
      expect(pubRes.body.page.publishedVersion).toBe(2);
      expect(pubRes.body.page.publishedAt).toBeTruthy();

      // 5. Public API now serves v2 with hidden section filtered out
      const pubAfter = await request(app).get('/api/pages/home');
      expect(pubAfter.status).toBe(200);
      expect(pubAfter.body.page.publishedVersion).toBe(2);
      expect(pubAfter.body.page.sections).toHaveLength(1);
      expect(pubAfter.body.page.sections[0].content.heading).toBe('New Draft Heading Only');
    });
  });

  describe('Site Settings APIs', () => {
    it('blocks unauthorized access', async () => {
      expect((await request(app).get('/api/admin/site-settings')).status).toBe(401);
      expect((await request(app).put('/api/admin/site-settings').send({})).status).toBe(401);
    });

    it('reads and updates site settings safely with Zod validation', async () => {
      const getRes = await request(app)
        .get('/api/admin/site-settings')
        .set('Cookie', adminCookie);
      expect(getRes.status).toBe(200);
      expect(getRes.body.settings.siteName).toBeDefined();
      expect(getRes.body.settings._id).toBeUndefined();

      const badRes = await request(app)
        .put('/api/admin/site-settings')
        .set('Cookie', adminCookie)
        .send({ siteName: '', developerName: 'Dev', publicEmail: 'bad' });
      expect(badRes.status).toBe(400);

      const updateRes = await request(app)
        .put('/api/admin/site-settings')
        .set('Cookie', adminCookie)
        .send({
          siteName: 'Updated Portfolio',
          developerName: 'Alex Dev',
          publicEmail: 'alex@example.com',
          theme: { accentColor: '#4D8EFF', mode: 'dark' },
        });
      expect(updateRes.status).toBe(200);
      expect(updateRes.body.settings.siteName).toBe('Updated Portfolio');
    });
  });

  describe('Cloudinary Media Upload & Delete APIs', () => {
    it('blocks unauthorized upload and deletion', async () => {
      expect((await request(app).post('/api/admin/media')).status).toBe(401);
      expect(
        (await request(app).delete('/api/admin/media/507f1f77bcf86cd799439011')).status
      ).toBe(401);
    });

    it('rejects invalid file types with 400', async () => {
      const res = await request(app)
        .post('/api/admin/media')
        .set('Cookie', adminCookie)
        .attach('file', Buffer.from('console.log(1)'), {
          filename: 'evil.js',
          contentType: 'application/javascript',
        });
      expect(res.status).toBe(400);
    });

    it('rejects oversized files with 413', async () => {
      const bigBuffer = Buffer.alloc(6 * 1024 * 1024, 0); // 6MB > 5MB default limit
      const res = await request(app)
        .post('/api/admin/media')
        .set('Cookie', adminCookie)
        .attach('file', bigBuffer, {
          filename: 'huge.png',
          contentType: 'image/png',
        });
      expect(res.status).toBe(413);
    });

    it('returns 503 cleanly when Cloudinary credentials are not configured', async () => {
      const prevCloud = process.env.CLOUDINARY_CLOUD_NAME;
      const prevKey = process.env.CLOUDINARY_API_KEY;
      const prevSecret = process.env.CLOUDINARY_API_SECRET;
      process.env.CLOUDINARY_CLOUD_NAME = '';
      process.env.CLOUDINARY_API_KEY = '';
      process.env.CLOUDINARY_API_SECRET = '';
      try {
        const res = await request(app)
          .post('/api/admin/media')
          .set('Cookie', adminCookie)
          .attach('file', Buffer.from([0x89, 0x50, 0x4e, 0x47]), {
            filename: 'sample.png',
            contentType: 'image/png',
          });
        expect(res.status).toBe(503);
        expect(res.body.message).toMatch(/not configured/i);
      } finally {
        if (prevCloud !== undefined) process.env.CLOUDINARY_CLOUD_NAME = prevCloud;
        else delete process.env.CLOUDINARY_CLOUD_NAME;
        if (prevKey !== undefined) process.env.CLOUDINARY_API_KEY = prevKey;
        else delete process.env.CLOUDINARY_API_KEY;
        if (prevSecret !== undefined) process.env.CLOUDINARY_API_SECRET = prevSecret;
        else delete process.env.CLOUDINARY_API_SECRET;
      }
    });
  });
});
