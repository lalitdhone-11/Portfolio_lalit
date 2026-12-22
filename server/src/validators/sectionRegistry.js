import { z } from 'zod';
import { safeUrlSchema, optionalSafeUrlSchema } from './common.validator.js';

const NO_EXECUTABLE_HTML = /<script\b|<\/script|javascript:|onerror\s*=|onload\s*=/i;

const safeText = (max = 500) =>
  z
    .string()
    .trim()
    .max(max)
    .refine((val) => !NO_EXECUTABLE_HTML.test(val), {
      message: 'Text must not contain executable HTML or script content',
    });

const requiredSafeText = (max = 200) =>
  safeText(max).refine((val) => val.length > 0, {
    message: 'Field cannot be empty',
  });

const ctaSchema = z.object({
  label: requiredSafeText(60),
  url: safeUrlSchema,
});

const optionalCtaSchema = ctaLinkSchemaOrUndefined();
function ctaLinkSchemaOrUndefined() {
  return ctaSchema.optional();
}

const listItemSchema = z.object({
  title: requiredSafeText(140),
  subtitle: safeText(160).optional().default(''),
  description: safeText(800).optional().default(''),
});

/**
 * Centralized CMS Section Schema Registry.
 * Every section type has a strict Zod schema; unknown section types are rejected.
 * Adding a new section type requires registering it here and in SECTION_TYPES.
 */
export const SECTION_CONTENT_SCHEMAS = {
  hero: z
    .object({
      eyebrow: safeText(120).optional().default(''),
      heading: requiredSafeText(200),
      subheading: safeText(600).optional().default(''),
      primaryCta: optionalCtaSchema,
      secondaryCta: optionalCtaSchema,
      profileImage: optionalSafeUrlSchema,
      profileImageAlt: safeText(200).optional().default(''),
      metrics: z
        .array(
          z.object({
            label: requiredSafeText(60),
            value: requiredSafeText(80),
          })
        )
        .max(6)
        .optional()
        .default([]),
    })
    .strict(),

  featuredProjects: z
    .object({
      eyebrow: safeText(100).optional().default(''),
      heading: requiredSafeText(160),
      subheading: safeText(400).optional().default(''),
      ctaLabel: safeText(60).optional().default(''),
      ctaUrl: optionalSafeUrlSchema,
      limit: z.number().int().min(1).max(12).optional().default(3),
    })
    .strict(),

  skillsPreview: z
    .object({
      eyebrow: safeText(100).optional().default(''),
      heading: requiredSafeText(160),
      subheading: safeText(400).optional().default(''),
      ctaLabel: safeText(60).optional().default(''),
      ctaUrl: optionalSafeUrlSchema,
    })
    .strict(),

  aboutPreview: z
    .object({
      eyebrow: safeText(100).optional().default(''),
      heading: requiredSafeText(160),
      body: safeText(1200).optional().default(''),
      highlights: z
        .array(
          z.object({
            title: requiredSafeText(100),
            description: safeText(300).optional().default(''),
          })
        )
        .max(6)
        .optional()
        .default([]),
      ctaLabel: safeText(60).optional().default(''),
      ctaUrl: optionalSafeUrlSchema,
    })
    .strict(),

  contactCta: z
    .object({
      heading: requiredSafeText(200),
      subheading: safeText(500).optional().default(''),
      ctaLabel: safeText(60).optional().default(''),
      ctaUrl: optionalSafeUrlSchema,
    })
    .strict(),

  aboutIntro: z
    .object({
      eyebrow: safeText(100).optional().default(''),
      heading: requiredSafeText(200),
      bio: safeText(2000).optional().default(''),
      profileImage: optionalSafeUrlSchema,
      profileImageAlt: safeText(200).optional().default(''),
    })
    .strict(),

  timeline: z
    .object({
      heading: requiredSafeText(160),
      items: z
        .array(
          z.object({
            period: requiredSafeText(80),
            title: requiredSafeText(140),
            organization: safeText(140).optional().default(''),
            description: safeText(1000).optional().default(''),
          })
        )
        .max(20)
        .default([]),
    })
    .strict(),

  listBlock: z
    .object({
      heading: requiredSafeText(160),
      items: z.array(listItemSchema).max(20).default([]),
    })
    .strict(),

  educationList: z
    .object({
      heading: requiredSafeText(160),
      items: z.array(listItemSchema).max(20).default([]),
    })
    .strict(),

  achievementsList: z
    .object({
      heading: requiredSafeText(160),
      items: z.array(listItemSchema).max(20).default([]),
    })
    .strict(),

  textBlock: z
    .object({
      eyebrow: safeText(100).optional().default(''),
      heading: requiredSafeText(200),
      body: requiredSafeText(4000),
    })
    .strict(),

  dualInfo: z
    .object({
      leftHeading: requiredSafeText(140),
      leftBody: safeText(1500).optional().default(''),
      rightHeading: requiredSafeText(140),
      rightItems: z.array(requiredSafeText(160)).max(20).default([]),
    })
    .strict(),

  pageHeader: z
    .object({
      eyebrow: safeText(100).optional().default(''),
      heading: requiredSafeText(200),
      subheading: safeText(600).optional().default(''),
    })
    .strict(),
};

export const REGISTERED_SECTION_TYPES = Object.keys(SECTION_CONTENT_SCHEMAS);

export const strictPageSectionSchema = z
  .object({
    sectionKey: z
      .string()
      .trim()
      .min(2)
      .max(80)
      .regex(/^[a-z0-9-]+$/, 'sectionKey must contain lowercase letters, numbers, and hyphens'),
    sectionType: z.string().trim(),
    label: requiredSafeText(100),
    order: z.number().int().min(0).max(100),
    isVisible: z.boolean().default(true),
    content: z.record(z.unknown()),
  })
  .superRefine((section, ctx) => {
    const contentSchema = SECTION_CONTENT_SCHEMAS[section.sectionType];
    if (!contentSchema) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['sectionType'],
        message: `Unsupported section type: ${section.sectionType}`,
      });
      return;
    }

    const parsed = contentSchema.safeParse(section.content);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['content', ...issue.path],
          message: issue.message,
        });
      }
    }
  })
  .transform((section) => {
    const contentSchema = SECTION_CONTENT_SCHEMAS[section.sectionType];
    return {
      ...section,
      content: contentSchema.parse(section.content),
    };
  });

export const strictPageDraftSchema = z.object({
  title: requiredSafeText(120),
  seo: z
    .object({
      metaTitle: safeText(120).optional().default(''),
      metaDescription: safeText(320).optional().default(''),
      ogImage: optionalSafeUrlSchema,
    })
    .default({ metaTitle: '', metaDescription: '', ogImage: '' }),
  sections: z
    .array(strictPageSectionSchema)
    .max(30)
    .superRefine((sections, ctx) => {
      const seen = new Set();
      sections.forEach((sec, idx) => {
        if (seen.has(sec.sectionKey)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [idx, 'sectionKey'],
            message: `Duplicate sectionKey: ${sec.sectionKey}`,
          });
        }
        seen.add(sec.sectionKey);
      });
    }),
});
