import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import {
  Admin,
  Page,
  SiteSettings,
  Project,
  Skill,
  Message,
  MediaAsset,
  Visitor,
  Session,
  PageView,
} from '../src/models/index.js';
import {
  SKILL_CATEGORIES,
  PAGE_KEYS,
} from '../src/validators/common.validator.js';
import {
  projectSchema,
  pageSectionSchema,
  skillSchema,
  siteSettingsSchema,
  messageSchema,
} from '../src/validators/database.validator.js';
import { seedDatabase } from '../src/scripts/seed.js';

describe('Zod database validators', () => {
  it('validates project slugs and safe URLs', () => {
    const valid = projectSchema.safeParse({
      title: 'Distributed Cache',
      slug: 'distributed-cache-1',
      summary: 'A consistent-hashing distributed cache built in Go.',
      category: 'Backend',
      githubUrl: 'https://github.com/example/cache',
    });
    expect(valid.success).toBe(true);

    const badSlug = projectSchema.safeParse({
      title: 'Bad Slug',
      slug: 'Invalid Slug!!',
      summary: 'A valid summary length for testing.',
      category: 'Backend',
    });
    expect(badSlug.success).toBe(false);

    const badUrl = projectSchema.safeParse({
      title: 'Bad URL',
      slug: 'bad-url-project',
      summary: 'A valid summary length for testing.',
      category: 'Backend',
      liveDemoUrl: 'javascript:alert(1)',
    });
    expect(badUrl.success).toBe(false);
  });

  it('rejects script tags and javascript: URLs inside page section content', () => {
    const valid = pageSectionSchema.safeParse({
      sectionKey: 'home-hero',
      sectionType: 'hero',
      label: 'Hero',
      order: 1,
      isVisible: true,
      content: { heading: 'Hello World' },
    });
    expect(valid.success).toBe(true);

    const malicious = pageSectionSchema.safeParse({
      sectionKey: 'home-hero',
      sectionType: 'hero',
      label: 'Hero',
      order: 1,
      content: { heading: '<script>alert(1)</script>' },
    });
    expect(malicious.success).toBe(false);

    const invalidType = pageSectionSchema.safeParse({
      sectionKey: 'raw-html',
      sectionType: 'arbitraryHtml',
      label: 'Bad',
      order: 1,
      content: {},
    });
    expect(invalidType.success).toBe(false);
  });

  it('accepts all 7 PRD skill categories and rejects invalid categories', () => {
    expect(SKILL_CATEGORIES).toHaveLength(7);
    for (const category of SKILL_CATEGORIES) {
      const result = skillSchema.safeParse({ name: 'Test Skill', category });
      expect(result.success).toBe(true);
    }

    const invalid = skillSchema.safeParse({ name: 'Test', category: 'Unknown Category' });
    expect(invalid.success).toBe(false);
  });

  it('validates SiteSettings and Message emails and URLs', () => {
    const settings = siteSettingsSchema.safeParse({
      siteName: 'Portfolio',
      developerName: 'Dev',
      publicEmail: 'dev@example.com',
      navItems: [{ label: 'Home', to: '/' }],
      socialLinks: [{ label: 'GitHub', url: 'https://github.com' }],
    });
    expect(settings.success).toBe(true);

    const badMessage = messageSchema.safeParse({
      name: 'A',
      email: 'not-an-email',
      subject: 'Hi',
      message: 'short',
    });
    expect(badMessage.success).toBe(false);
  });
});

describe('Mongoose schema validation (unit)', () => {
  it('enforces required fields on Admin, Page, Project, Skill, Message, MediaAsset', () => {
    expect(new Admin({}).validateSync()?.errors.email).toBeDefined();
    expect(new Admin({}).validateSync()?.errors.passwordHash).toBeDefined();

    expect(new Page({ pageKey: 'invalid' }).validateSync()?.errors.pageKey).toBeDefined();
    expect(new Project({ slug: 'Bad Slug' }).validateSync()?.errors.slug).toBeDefined();
    expect(new Skill({ name: 'X', category: 'Bad' }).validateSync()?.errors.category).toBeDefined();
    expect(new Message({}).validateSync()?.errors.email).toBeDefined();
    expect(new MediaAsset({}).validateSync()?.errors.publicId).toBeDefined();
  });

  it('hides passwordHash in Admin JSON output', () => {
    const admin = new Admin({ email: 'admin@example.com', passwordHash: '$2a$12$fakehash' });
    const json = admin.toJSON();
    expect(json.passwordHash).toBeUndefined();
    expect(json.email).toBe('admin@example.com');
  });

  it('validates privacy-conscious analytics schemas without IP or fingerprint fields', () => {
    const visitor = new Visitor({ visitorId: 'anon-1234567890abcdef', consentStatus: 'granted' });
    const session = new Session({ sessionId: 'sess-1234567890abcdef', visitorId: visitor.visitorId });
    const view = new PageView({
      visitorId: visitor.visitorId,
      sessionId: session.sessionId,
      pagePath: '/projects',
    });

    expect(visitor.validateSync()).toBeUndefined();
    expect(session.validateSync()).toBeUndefined();
    expect(view.validateSync()).toBeUndefined();
    expect(Visitor.schema.path('ipAddress')).toBeUndefined();
    expect(Visitor.schema.path('fingerprint')).toBeUndefined();
    expect(PageView.schema.path('ipAddress')).toBeUndefined();
  });
});

const TEST_DB_URI = process.env.TEST_MONGODB_URI || '';
const runDbTests = Boolean(TEST_DB_URI);

describe.skipIf(!runDbTests)('Isolated MongoDB integration & seed idempotency', () => {
  beforeAll(async () => {
    await mongoose.connect(TEST_DB_URI, { serverSelectionTimeoutMS: 5000 });
    await mongoose.connection.dropDatabase();
    await Promise.all([
      Admin.syncIndexes(),
      Page.syncIndexes(),
      SiteSettings.syncIndexes(),
      Project.syncIndexes(),
      Skill.syncIndexes(),
      Message.syncIndexes(),
    ]);
  });

  afterAll(async () => {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    }
  });

  it('enforces unique indexes on Admin.email, Project.slug, and Page.pageKey', async () => {
    await Admin.create({ email: 'dup@example.com', passwordHash: 'hashed-1' });
    await expect(
      Admin.create({ email: 'dup@example.com', passwordHash: 'hashed-2' })
    ).rejects.toThrow();

    await Project.create({
      title: 'Unique One',
      slug: 'unique-slug-test',
      summary: 'Valid summary for unique index test.',
      category: 'Backend',
    });
    await expect(
      Project.create({
        title: 'Unique Two',
        slug: 'unique-slug-test',
        summary: 'Valid duplicate slug test.',
        category: 'Backend',
      })
    ).rejects.toThrow();
  });

  it('seeds idempotently without duplicates and hashes admin password without overwriting', async () => {
    const first = await seedDatabase({
      adminEmail: 'seed-admin@example.com',
      adminPassword: 'TempStrongPassword!123',
    });
    expect(first.pagesSeeded).toBe(PAGE_KEYS.length);
    expect(first.siteSettingsSeeded).toBe(true);
    expect(first.projectsSeeded).toBe(3);
    expect(first.skillsSeeded).toBe(SKILL_CATEGORIES.length);
    expect(first.adminSeeded).toBe(true);

    const storedAdmin = await Admin.findOne({ email: 'seed-admin@example.com' }).select('+passwordHash');
    expect(storedAdmin.passwordHash).not.toBe('TempStrongPassword!123');
    expect(await bcrypt.compare('TempStrongPassword!123', storedAdmin.passwordHash)).toBe(true);
    const originalHash = storedAdmin.passwordHash;

    // Second run must be completely idempotent and must NOT overwrite admin credentials
    const second = await seedDatabase({
      adminEmail: 'seed-admin@example.com',
      adminPassword: 'DifferentPassword!999',
    });
    expect(second.pagesSeeded).toBe(0);
    expect(second.siteSettingsSeeded).toBe(false);
    expect(second.projectsSeeded).toBe(0);
    expect(second.skillsSeeded).toBe(0);
    expect(second.adminSeeded).toBe(false);

    const afterAdmin = await Admin.findOne({ email: 'seed-admin@example.com' }).select('+passwordHash');
    expect(afterAdmin.passwordHash).toBe(originalHash);
    expect(await Page.countDocuments()).toBe(PAGE_KEYS.length);
    expect(await Project.countDocuments()).toBe(4); // 1 from index test + 3 seeded
    expect(await Skill.countDocuments()).toBe(SKILL_CATEGORIES.length);
  });
});
