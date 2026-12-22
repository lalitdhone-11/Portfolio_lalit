import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { createContactRateLimiter } from '../src/middlewares/rateLimit.middleware.js';
import { Admin, Project, Skill, Message } from '../src/models/index.js';
import { seedDatabase } from '../src/scripts/seed.js';

const TEST_DB_URI = process.env.TEST_MONGODB_URI || '';
const runDbTests = Boolean(TEST_DB_URI);
const TEST_JWT_SECRET = 'test-only-phase5-secret-jwt-key-32-chars-minimum!';
const TEST_ADMIN_EMAIL = 'phase5-admin@example.com';
const TEST_ADMIN_PASSWORD = 'Phase5StrongPassword!123';

describe.skipIf(!runDbTests)('Phase 5: Projects, Skills, Contact & Public APIs', () => {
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
      Project.syncIndexes(),
      Skill.syncIndexes(),
      Message.syncIndexes(),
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

  describe('Unauthorized Admin Protection', () => {
    it('blocks unauthenticated access to all Phase 5 admin routes', async () => {
      expect((await request(app).get('/api/admin/projects')).status).toBe(401);
      expect((await request(app).post('/api/admin/projects').send({})).status).toBe(401);
      expect((await request(app).get('/api/admin/skills')).status).toBe(401);
      expect((await request(app).post('/api/admin/skills').send({})).status).toBe(401);
      expect((await request(app).get('/api/admin/messages')).status).toBe(401);
    });
  });

  describe('Projects Admin CRUD & Public Isolation', () => {
    let createdId;

    it('creates a draft project and rejects duplicate slugs with 409', async () => {
      const payload = {
        title: 'Phase 5 API Engine',
        slug: 'phase-5-api-engine',
        summary: 'A clean REST API engine engineered for Phase 5 tests.',
        description: 'Full case study details for testing.',
        category: 'Backend',
        technologies: ['Node.js', 'Express', 'MongoDB'],
        featured: false,
        displayOrder: 10,
        publicationStatus: 'draft',
      };

      const res = await request(app)
        .post('/api/admin/projects')
        .set('Cookie', adminCookie)
        .send(payload);
      expect(res.status).toBe(201);
      expect(res.body.project.slug).toBe('phase-5-api-engine');
      createdId = res.body.project.id;

      const dup = await request(app)
        .post('/api/admin/projects')
        .set('Cookie', adminCookie)
        .send(payload);
      expect(dup.status).toBe(409);
    });

    it('hides draft project from public listing and detail endpoints', async () => {
      const listRes = await request(app).get('/api/projects');
      expect(listRes.status).toBe(200);
      expect(listRes.body.projects.some((p) => p.slug === 'phase-5-api-engine')).toBe(false);

      const detailRes = await request(app).get('/api/projects/phase-5-api-engine');
      expect(detailRes.status).toBe(404);
    });

    it('updates, publishes, features, and serves project publicly without internal fields', async () => {
      const updateRes = await request(app)
        .put(`/api/admin/projects/${createdId}`)
        .set('Cookie', adminCookie)
        .send({
          title: 'Phase 5 API Engine v2',
          slug: 'phase-5-api-engine',
          summary: 'Updated REST API engine summary for testing.',
          description: 'Detailed public description.',
          category: 'Backend',
          technologies: ['Node.js', 'Express'],
          status: 'Completed',
          featured: false,
          displayOrder: 10,
          publicationStatus: 'draft',
        });
      expect(updateRes.status).toBe(200);
      expect(updateRes.body.project.title).toBe('Phase 5 API Engine v2');

      const pubRes = await request(app)
        .patch(`/api/admin/projects/${createdId}/publish`)
        .set('Cookie', adminCookie)
        .send({ publicationStatus: 'published' });
      expect(pubRes.status).toBe(200);
      expect(pubRes.body.project.publicationStatus).toBe('published');

      const featRes = await request(app)
        .patch(`/api/admin/projects/${createdId}/feature`)
        .set('Cookie', adminCookie)
        .send({ featured: true });
      expect(featRes.status).toBe(200);
      expect(featRes.body.project.featured).toBe(true);

      const publicDetail = await request(app).get('/api/projects/phase-5-api-engine');
      expect(publicDetail.status).toBe(200);
      expect(publicDetail.body.project.title).toBe('Phase 5 API Engine v2');
      expect(publicDetail.body.project._id).toBeUndefined();
      expect(publicDetail.body.project.__v).toBeUndefined();
    });

    it('supports pagination, category filtering, featured filtering, and reordering', async () => {
      const filtered = await request(app).get('/api/projects?category=Backend&featured=true');
      expect(filtered.status).toBe(200);
      expect(filtered.body.projects.every((p) => p.category === 'Backend' && p.featured)).toBe(true);

      const paged = await request(app).get('/api/projects?page=1&limit=1');
      expect(paged.status).toBe(200);
      expect(paged.body.projects).toHaveLength(1);
      expect(paged.body.pagination.total).toBeGreaterThanOrEqual(2);

      const reorderRes = await request(app)
        .patch('/api/admin/projects/reorder')
        .set('Cookie', adminCookie)
        .send({ items: [{ id: createdId, displayOrder: 0 }] });
      expect(reorderRes.status).toBe(200);
      expect(reorderRes.body.projects[0].id).toBe(createdId);
    });

    it('deletes project cleanly and returns 404 for unknown slug', async () => {
      const delRes = await request(app)
        .delete(`/api/admin/projects/${createdId}`)
        .set('Cookie', adminCookie);
      expect(delRes.status).toBe(200);
      expect(delRes.body.deleted).toBe(true);

      const unknown = await request(app).get('/api/projects/does-not-exist-slug');
      expect(unknown.status).toBe(404);
    });
  });

  describe('Skills Admin CRUD & Public Visibility', () => {
    let skillId;

    it('rejects invalid skill category with 400', async () => {
      const res = await request(app)
        .post('/api/admin/skills')
        .set('Cookie', adminCookie)
        .send({ name: 'Bad', category: 'Not A Real Category' });
      expect(res.status).toBe(400);
    });

    it('creates, hides, updates, reorders, and deletes skills with public filtering', async () => {
      const createRes = await request(app)
        .post('/api/admin/skills')
        .set('Cookie', adminCookie)
        .send({
          name: 'Hidden Test Skill',
          category: 'Databases',
          description: 'Internal test skill.',
          displayOrder: 5,
          isVisible: false,
        });
      expect(createRes.status).toBe(201);
      skillId = createRes.body.skill.id;

      // Public API must exclude hidden skills
      const pubHidden = await request(app).get('/api/skills');
      expect(pubHidden.status).toBe(200);
      expect(pubHidden.body.skills.some((s) => s.name === 'Hidden Test Skill')).toBe(false);

      // Update to visible
      const updRes = await request(app)
        .put(`/api/admin/skills/${skillId}`)
        .set('Cookie', adminCookie)
        .send({
          name: 'Visible Test Skill',
          category: 'Databases',
          description: 'Now visible publicly.',
          displayOrder: 0,
          isVisible: true,
        });
      expect(updRes.status).toBe(200);

      const pubVisible = await request(app).get('/api/skills');
      expect(pubVisible.status).toBe(200);
      expect(pubVisible.body.skills.some((s) => s.name === 'Visible Test Skill')).toBe(true);

      // Reorder
      const reorderRes = await request(app)
        .patch('/api/admin/skills/reorder')
        .set('Cookie', adminCookie)
        .send({ items: [{ id: skillId, displayOrder: 2 }] });
      expect(reorderRes.status).toBe(200);

      // Delete
      const delRes = await request(app)
        .delete(`/api/admin/skills/${skillId}`)
        .set('Cookie', adminCookie);
      expect(delRes.status).toBe(200);
    });
  });

  describe('Contact Submission & Admin Messages Inbox', () => {
    let messageId;

    it('rejects invalid email and missing fields with 400', async () => {
      const missing = await request(app).post('/api/contact').send({});
      expect(missing.status).toBe(400);

      const badEmail = await request(app).post('/api/contact').send({
        name: 'Tester',
        email: 'not-an-email',
        subject: 'Hello',
        message: 'A valid message body exceeding ten chars.',
      });
      expect(badEmail.status).toBe(400);
    });

    it('saves valid submission, filters honeypot spam silently, and supports admin triage', async () => {
      const valid = await request(app).post('/api/contact').send({
        name: 'Recruiter Name',
        email: 'recruiter@example.com',
        subject: 'Engineering Opportunity',
        message: 'We would love to discuss a backend software engineering role.',
      });
      expect(valid.status).toBe(201);

      // Honeypot spam must not persist
      const spam = await request(app).post('/api/contact').send({
        name: 'Bot',
        email: 'bot@example.com',
        subject: 'Buy links',
        message: 'Spam message body with more than ten characters.',
        website: 'https://spam.example.com',
      });
      expect(spam.status).toBe(201);

      const listRes = await request(app)
        .get('/api/admin/messages?status=unread&page=1&limit=10')
        .set('Cookie', adminCookie);
      expect(listRes.status).toBe(200);
      expect(listRes.body.messages).toHaveLength(1);
      messageId = listRes.body.messages[0].id;

      const patchRes = await request(app)
        .patch(`/api/admin/messages/${messageId}/status`)
        .set('Cookie', adminCookie)
        .send({ status: 'read' });
      expect(patchRes.status).toBe(200);
      expect(patchRes.body.message.status).toBe('read');

      const delRes = await request(app)
        .delete(`/api/admin/messages/${messageId}`)
        .set('Cookie', adminCookie);
      expect(delRes.status).toBe(200);
      expect(delRes.body.deleted).toBe(true);
    });

    it('enforces contact submission rate limiting', async () => {
      const limitedApp = createApp({
        allowedOrigins: ['http://localhost:5173'],
        contactLimiter: createContactRateLimiter({ windowMs: 60000, max: 2 }),
      });
      const payload = {
        name: 'Visitor',
        email: 'visitor@example.com',
        subject: 'Hello',
        message: 'Valid message body exceeding ten characters.',
      };

      await request(limitedApp).post('/api/contact').send(payload);
      await request(limitedApp).post('/api/contact').send(payload);
      const blocked = await request(limitedApp).post('/api/contact').send(payload);
      expect(blocked.status).toBe(429);
    });
  });
});
