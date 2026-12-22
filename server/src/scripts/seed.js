import { pathToFileURL } from 'node:url';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { Admin, Page, SiteSettings, Project, Skill } from '../models/index.js';
import { adminSeedSchema } from '../validators/database.validator.js';

const PLACEHOLDER_PAGES = [
  {
    pageKey: 'home',
    slug: '/',
    draft: {
      title: 'Home Page',
      seo: {
        metaTitle: '[Placeholder] Software Engineer Portfolio',
        metaDescription:
          'Editable placeholder home page describing software engineering work, skills, and projects.',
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
            eyebrow: '[Placeholder] Software Engineer • Full Stack',
            heading: 'Building resilient distributed systems and developer tools.',
            subheading:
              '[Placeholder] Replace this introduction in the Admin CMS with your own engineering story and focus areas.',
            primaryCta: { label: 'View Projects', url: '/projects' },
            secondaryCta: { label: 'Download Resume', url: '#resume-placeholder' },
          },
        },
        {
          sectionKey: 'home-featured-projects',
          sectionType: 'featuredProjects',
          label: 'Featured Projects',
          order: 2,
          isVisible: true,
          content: {
            eyebrow: 'Selected Work',
            heading: 'Featured Engineering Work',
            subheading: '[Placeholder] Curated projects marked as featured in the Admin CMS.',
            ctaLabel: 'View all projects',
            ctaUrl: '/projects',
            limit: 3,
          },
        },
        {
          sectionKey: 'home-skills-preview',
          sectionType: 'skillsPreview',
          label: 'Skills Preview',
          order: 3,
          isVisible: true,
          content: {
            eyebrow: 'Technical Stack',
            heading: 'Core Technical Stack',
            subheading: '[Placeholder] Skills grouped by engineering domain.',
            ctaLabel: 'Explore all skills',
            ctaUrl: '/skills',
          },
        },
        {
          sectionKey: 'home-about-preview',
          sectionType: 'aboutPreview',
          label: 'About Preview',
          order: 4,
          isVisible: true,
          content: {
            eyebrow: 'About',
            heading: 'Engineering Philosophy',
            body: '[Placeholder] Share how you approach architecture, trade-offs, security, and maintainability.',
            ctaLabel: 'Read full background',
            ctaUrl: '/about',
          },
        },
        {
          sectionKey: 'home-contact-cta',
          sectionType: 'contactCta',
          label: 'Contact CTA',
          order: 5,
          isVisible: true,
          content: {
            heading: "Let's build something reliable together.",
            subheading: '[Placeholder] Open to engineering roles and technical collaboration.',
            ctaLabel: 'Get in Touch',
            ctaUrl: '/contact',
          },
        },
      ],
    },
  },
  {
    pageKey: 'about',
    slug: '/about',
    draft: {
      title: 'About Page',
      seo: {
        metaTitle: '[Placeholder] About',
        metaDescription: 'Editable placeholder biography, education, and career objectives.',
        ogImage: '',
      },
      sections: [
        {
          sectionKey: 'about-intro',
          sectionType: 'aboutIntro',
          label: 'Introduction & Profile',
          order: 1,
          isVisible: true,
          content: {
            eyebrow: 'About',
            heading: 'Engineering systems built to endure scale and scrutiny.',
            bio: '[Placeholder] Add your professional summary and engineering background via the CMS.',
          },
        },
        {
          sectionKey: 'about-education',
          sectionType: 'listBlock',
          label: 'Education',
          order: 2,
          isVisible: true,
          content: {
            heading: 'Education',
            items: [
              {
                title: '[Placeholder] B.S. in Computer Science',
                subtitle: 'University Name • Year',
                description: 'Add relevant coursework and focus areas.',
              },
            ],
          },
        },
      ],
    },
  },
  {
    pageKey: 'skills',
    slug: '/skills',
    draft: {
      title: 'Skills Page',
      seo: {
        metaTitle: '[Placeholder] Skills',
        metaDescription: 'Editable placeholder technical skills organized by category.',
        ogImage: '',
      },
      sections: [
        {
          sectionKey: 'skills-header',
          sectionType: 'pageHeader',
          label: 'Page Header',
          order: 1,
          isVisible: true,
          content: {
            eyebrow: 'Technical Stack',
            heading: 'Technical Capabilities & Stack',
            subheading: '[Placeholder] Skills managed dynamically from the Skills CMS screen.',
          },
        },
      ],
    },
  },
  {
    pageKey: 'projects',
    slug: '/projects',
    draft: {
      title: 'Projects Page',
      seo: {
        metaTitle: '[Placeholder] Projects',
        metaDescription: 'Editable placeholder engineering case studies and projects.',
        ogImage: '',
      },
      sections: [
        {
          sectionKey: 'projects-header',
          sectionType: 'pageHeader',
          label: 'Page Header',
          order: 1,
          isVisible: true,
          content: {
            eyebrow: 'Case Studies',
            heading: 'Engineering Case Studies',
            subheading: '[Placeholder] Filterable projects managed from the Projects CMS screen.',
          },
        },
      ],
    },
  },
  {
    pageKey: 'contact',
    slug: '/contact',
    draft: {
      title: 'Contact Page',
      seo: {
        metaTitle: '[Placeholder] Contact',
        metaDescription: 'Editable placeholder contact introduction and direct channels.',
        ogImage: '',
      },
      sections: [
        {
          sectionKey: 'contact-header',
          sectionType: 'pageHeader',
          label: 'Contact Introduction',
          order: 1,
          isVisible: true,
          content: {
            eyebrow: 'Contact',
            heading: 'Get in Touch',
            subheading: '[Placeholder] Reach out for engineering roles or project collaborations.',
          },
        },
      ],
    },
  },
];

const PLACEHOLDER_SITE_SETTINGS = {
  key: 'default',
  siteName: '[Placeholder] Developer Portfolio',
  developerName: '[Placeholder] Developer Name',
  initials: 'DP',
  role: 'Software Engineer',
  tagline: '[Placeholder] Full-stack engineering, APIs, and distributed systems.',
  logoUrl: '',
  faviconUrl: '',
  profileImageUrl: '',
  resumeUrl: '',
  publicEmail: 'placeholder@example.com',
  location: 'Remote',
  responseTime: 'Typically responds within 24 hours.',
  navItems: [
    { label: 'Home', to: '/' },
    { label: 'About', to: '/about' },
    { label: 'Skills', to: '/skills' },
    { label: 'Projects', to: '/projects' },
    { label: 'Contact', to: '/contact' },
  ],
  socialLinks: [
    { label: 'GitHub', url: 'https://github.com', icon: 'code' },
    { label: 'LinkedIn', url: 'https://linkedin.com', icon: 'work' },
  ],
  theme: {
    accentColor: '#4D8EFF',
    mode: 'dark',
  },
  footer: {
    copyright: '[Placeholder] © 2026 Developer Name.',
    note: '',
  },
  availability: {
    label: 'Available for opportunities',
    active: true,
  },
  seoDefaults: {
    metaTitle: '[Placeholder] Developer Portfolio',
    metaDescription: 'Software engineer portfolio managed through a private CMS.',
    ogImage: '',
  },
};

const PLACEHOLDER_PROJECTS = [
  {
    title: '[Placeholder] PulseTrace Observability',
    slug: 'pulsetrace-observability',
    summary: '[Placeholder] Distributed tracing collector and flamegraph explorer case study.',
    description: '[Placeholder] Replace with a full case study in the Admin CMS.',
    thumbnail: '',
    gallery: [],
    technologies: ['Go', 'React', 'ClickHouse', 'Docker'],
    category: 'Full Stack',
    status: 'Completed',
    featured: true,
    displayOrder: 1,
    publicationStatus: 'published',
    githubUrl: 'https://github.com',
    liveDemoUrl: '',
  },
  {
    title: '[Placeholder] ShardKV Cache Engine',
    slug: 'shardkv-cache-engine',
    summary: '[Placeholder] Consistent-hash distributed key-value cache engine.',
    description: '[Placeholder] Replace with architecture notes and benchmarks.',
    thumbnail: '',
    gallery: [],
    technologies: ['Rust', 'Tokio', 'gRPC'],
    category: 'Backend',
    status: 'Completed',
    featured: true,
    displayOrder: 2,
    publicationStatus: 'published',
    githubUrl: 'https://github.com',
    liveDemoUrl: '',
  },
  {
    title: '[Placeholder] WasmBench Profiler',
    slug: 'wasmbench-profiler',
    summary: '[Placeholder] Browser-native WebAssembly benchmarking workspace.',
    description: '[Placeholder] Work-in-progress placeholder project.',
    thumbnail: '',
    gallery: [],
    technologies: ['React', 'WebAssembly', 'Vite'],
    category: 'Frontend',
    status: 'In Progress',
    featured: false,
    displayOrder: 3,
    publicationStatus: 'draft',
    githubUrl: 'https://github.com',
    liveDemoUrl: '',
  },
];

const PLACEHOLDER_SKILLS = [
  { name: 'JavaScript', category: 'Programming Languages', icon: 'javascript', description: '[Placeholder] Modern ES2023 full-stack JavaScript.', experienceLevel: 'Core', displayOrder: 1, isVisible: true },
  { name: 'React.js', category: 'Frontend Development', icon: 'web', description: '[Placeholder] Composable, accessible UI systems.', experienceLevel: 'Core', displayOrder: 1, isVisible: true },
  { name: 'Node.js & Express', category: 'Backend Development', icon: 'dns', description: '[Placeholder] REST APIs and middleware architectures.', experienceLevel: 'Core', displayOrder: 1, isVisible: true },
  { name: 'MongoDB Atlas', category: 'Databases', icon: 'storage', description: '[Placeholder] Document modeling, indexing, and aggregations.', experienceLevel: 'Core', displayOrder: 1, isVisible: true },
  { name: 'Mongoose & Zod', category: 'Frameworks and Libraries', icon: 'schema', description: '[Placeholder] Runtime validation and schema modeling.', experienceLevel: 'Core', displayOrder: 1, isVisible: true },
  { name: 'Git & Docker', category: 'Developer Tools', icon: 'deployed_code', description: '[Placeholder] Version control and containerized workflows.', experienceLevel: 'Core', displayOrder: 1, isVisible: true },
  { name: 'System Design', category: 'Other Technical Skills', icon: 'hub', description: '[Placeholder] Reliability, observability, and trade-off analysis.', experienceLevel: 'Core', displayOrder: 1, isVisible: true },
];

export async function seedDatabase({
  adminEmail = process.env.ADMIN_SEED_EMAIL,
  adminPassword = process.env.ADMIN_SEED_PASSWORD,
} = {}) {
  const summary = {
    pagesSeeded: 0,
    siteSettingsSeeded: false,
    projectsSeeded: 0,
    skillsSeeded: 0,
    adminSeeded: false,
    adminSkippedReason: null,
  };

  // 1. Pages (idempotent upsert by pageKey; does not overwrite existing edits)
  for (const page of PLACEHOLDER_PAGES) {
    const publishedSnapshot = { ...page.draft, updatedAt: new Date() };
    const result = await Page.updateOne(
      { pageKey: page.pageKey },
      {
        $setOnInsert: {
          pageKey: page.pageKey,
          slug: page.slug,
          draft: page.draft,
          published: publishedSnapshot,
          publicationStatus: 'published',
          publishedVersion: 1,
          publishedAt: new Date(),
        },
      },
      { upsert: true }
    );
    if (result.upsertedCount > 0) summary.pagesSeeded += 1;
  }

  // 2. SiteSettings singleton (idempotent)
  const settingsResult = await SiteSettings.updateOne(
    { key: 'default' },
    { $setOnInsert: PLACEHOLDER_SITE_SETTINGS },
    { upsert: true }
  );
  summary.siteSettingsSeeded = settingsResult.upsertedCount > 0;

  // 3. Placeholder projects (idempotent by unique slug)
  for (const project of PLACEHOLDER_PROJECTS) {
    const result = await Project.updateOne(
      { slug: project.slug },
      { $setOnInsert: project },
      { upsert: true }
    );
    if (result.upsertedCount > 0) summary.projectsSeeded += 1;
  }

  // 4. Placeholder skills (idempotent by name + category)
  for (const skill of PLACEHOLDER_SKILLS) {
    const result = await Skill.updateOne(
      { name: skill.name, category: skill.category },
      { $setOnInsert: skill },
      { upsert: true }
    );
    if (result.upsertedCount > 0) summary.skillsSeeded += 1;
  }

  // 5. Initial Admin account (only when env vars are securely provided; never overwrites)
  if (adminEmail && adminPassword) {
    const parsed = adminSeedSchema.parse({ email: adminEmail, password: adminPassword });
    const existingAdmin = await Admin.findOne({ email: parsed.email });
    if (existingAdmin) {
      summary.adminSkippedReason = 'Admin already exists; existing credentials preserved.';
    } else {
      const passwordHash = await bcrypt.hash(parsed.password, 12);
      await Admin.create({
        email: parsed.email,
        passwordHash,
        role: parsed.role,
      });
      summary.adminSeeded = true;
    }
  } else {
    summary.adminSkippedReason =
      'ADMIN_SEED_EMAIL / ADMIN_SEED_PASSWORD not configured; skipped admin seed.';
  }

  return summary;
}

const isDirectExecution =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectExecution) {
  (async () => {
    try {
      const conn = await connectDatabase(env.MONGODB_URI);
      if (!conn.connected) {
        console.error('[seed] Database connection unavailable. Aborting seed.');
        process.exit(1);
      }
      const result = await seedDatabase();
      console.info('[seed] Completed successfully:', result);
    } catch (err) {
      console.error('[seed] Failed:', err.message);
      process.exitCode = 1;
    } finally {
      await disconnectDatabase();
    }
  })();
}
