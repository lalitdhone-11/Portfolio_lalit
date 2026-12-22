import { z } from 'zod';
import {
  emailSchema,
  safeUrlSchema,
  optionalSafeUrlSchema,
  slugSchema,
  pageKeySchema,
  projectPublicationStatusSchema,
  projectStatusSchema,
  projectCategorySchema,
  skillCategorySchema,
  sectionTypeSchema,
  messageStatusSchema,
  consentStatusSchema,
  deviceCategorySchema,
} from './common.validator.js';

export const seoMetadataSchema = z.object({
  metaTitle: z.string().trim().max(120).default(''),
  metaDescription: z.string().trim().max(320).default(''),
  ogImage: optionalSafeUrlSchema,
});

export const ctaLinkSchema = z.object({
  label: z.string().trim().min(1).max(60),
  url: safeUrlSchema,
});

export const pageSectionSchema = z.object({
  sectionKey: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, 'sectionKey must contain lowercase letters, numbers, and hyphens'),
  sectionType: sectionTypeSchema,
  label: z.string().trim().min(1).max(100),
  order: z.number().int().min(0).max(100),
  isVisible: z.boolean().default(true),
  content: z
    .record(z.unknown())
    .refine(
      (obj) => {
        const serialized = JSON.stringify(obj);
        return !/<script\b|javascript:/i.test(serialized);
      },
      { message: 'Section content must not contain script tags or javascript: URLs' }
    ),
});

export const pageSnapshotSchema = z.object({
  title: z.string().trim().min(1).max(120),
  seo: seoMetadataSchema.default({ metaTitle: '', metaDescription: '', ogImage: '' }),
  sections: z.array(pageSectionSchema).default([]),
});

export const pageCreateSchema = z.object({
  pageKey: pageKeySchema,
  slug: z.string().trim().min(1).max(100),
  draft: pageSnapshotSchema,
});

export const siteSettingsSchema = z.object({
  siteName: z.string().trim().min(1).max(80),
  developerName: z.string().trim().min(1).max(80),
  initials: z.string().trim().max(4).optional().default(''),
  role: z.string().trim().max(100).optional().default(''),
  tagline: z.string().trim().max(240).optional().default(''),
  logoUrl: optionalSafeUrlSchema,
  faviconUrl: optionalSafeUrlSchema,
  profileImageUrl: optionalSafeUrlSchema,
  resumeUrl: optionalSafeUrlSchema,
  publicEmail: emailSchema,
  location: z.string().trim().max(120).optional().default(''),
  responseTime: z.string().trim().max(160).optional().default(''),
  navItems: z
    .array(z.object({ label: z.string().trim().min(1).max(40), to: safeUrlSchema }))
    .default([]),
  socialLinks: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(40),
        url: safeUrlSchema,
        icon: z.string().trim().max(40).optional().default('link'),
      })
    )
    .default([]),
  theme: z
    .object({
      accentColor: z
        .string()
        .trim()
        .regex(/^#[0-9a-fA-F]{6}$/, 'Accent color must be a 6-digit hex value')
        .default('#4D8EFF'),
      mode: z.enum(['dark']).default('dark'),
    })
    .default({ accentColor: '#4D8EFF', mode: 'dark' }),
  footer: z
    .object({
      copyright: z.string().trim().max(180).default(''),
      note: z.string().trim().max(240).optional().default(''),
    })
    .default({ copyright: '', note: '' }),
  availability: z
    .object({
      label: z.string().trim().max(80).default(''),
      active: z.boolean().default(true),
    })
    .default({ label: '', active: true }),
  seoDefaults: seoMetadataSchema.default({ metaTitle: '', metaDescription: '', ogImage: '' }),
});

export const projectSchema = z.object({
  title: z.string().trim().min(2).max(120),
  slug: slugSchema,
  summary: z.string().trim().min(10).max(400),
  description: z.string().trim().max(4000).optional().default(''),
  thumbnail: optionalSafeUrlSchema,
  gallery: z
    .array(z.object({ url: safeUrlSchema, alt: z.string().trim().max(200).default('') }))
    .default([]),
  technologies: z.array(z.string().trim().min(1).max(40)).default([]),
  category: projectCategorySchema,
  problemStatement: z.string().trim().max(2000).optional().default(''),
  solution: z.string().trim().max(2000).optional().default(''),
  features: z.array(z.string().trim().min(1).max(240)).default([]),
  architecture: z
    .object({
      summary: z.string().trim().max(2000).default(''),
      layers: z
        .array(
          z.object({
            name: z.string().trim().min(1).max(80),
            detail: z.string().trim().max(240).default(''),
          })
        )
        .default([]),
    })
    .default({ summary: '', layers: [] }),
  challenges: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(120),
        detail: z.string().trim().min(1).max(1000),
      })
    )
    .default([]),
  githubUrl: optionalSafeUrlSchema,
  liveDemoUrl: optionalSafeUrlSchema,
  status: projectStatusSchema.default('Completed'),
  featured: z.boolean().default(false),
  displayOrder: z.number().int().min(0).default(0),
  publicationStatus: projectPublicationStatusSchema.default('draft'),
});

export const skillSchema = z.object({
  name: z.string().trim().min(1).max(80),
  icon: z.string().trim().max(60).optional().default('code'),
  category: skillCategorySchema,
  description: z.string().trim().max(400).optional().default(''),
  experienceLevel: z.string().trim().max(40).optional().default(''),
  displayOrder: z.number().int().min(0).default(0),
  isVisible: z.boolean().default(true),
});

export const messageSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: emailSchema,
  subject: z.string().trim().min(2).max(160),
  message: z.string().trim().min(10).max(4000),
  status: messageStatusSchema.optional().default('unread'),
});

export const mediaAssetSchema = z.object({
  publicId: z.string().trim().min(1).max(240),
  secureUrl: safeUrlSchema,
  resourceType: z.enum(['image', 'raw', 'video', 'auto']).default('image'),
  format: z.string().trim().max(20).optional().default(''),
  bytes: z.number().int().min(0).default(0),
  originalFilename: z.string().trim().max(240).optional().default(''),
  folder: z.string().trim().max(120).optional().default(''),
});

export const visitorSchema = z.object({
  visitorId: z.string().trim().min(16).max(128),
  consentStatus: consentStatusSchema.default('denied'),
  deviceCategory: deviceCategorySchema.default('other'),
  browserCategory: z.string().trim().max(40).optional().default('other'),
  operatingSystemCategory: z.string().trim().max(40).optional().default('other'),
});

export const adminSeedSchema = z.object({
  email: emailSchema,
  password: z.string().min(8, 'Admin seed password must be at least 8 characters').max(128),
  role: z.enum(['admin']).default('admin'),
});
