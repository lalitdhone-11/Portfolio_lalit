import { z } from 'zod';

export const PAGE_KEYS = ['home', 'about', 'skills', 'projects', 'contact'];

export const PAGE_PUBLICATION_STATUSES = [
  'draft',
  'published',
  'has_unpublished_changes',
];

export const PROJECT_PUBLICATION_STATUSES = ['draft', 'published'];

export const PROJECT_STATUSES = ['Completed', 'In Progress'];

export const PROJECT_CATEGORIES = [
  'Frontend',
  'Backend',
  'Full Stack',
  'AI/ML',
  'Other',
];

export const SKILL_CATEGORIES = [
  'Programming Languages',
  'Frontend Development',
  'Backend Development',
  'Databases',
  'Frameworks and Libraries',
  'Developer Tools',
  'Other Technical Skills',
];

export const SECTION_TYPES = [
  'hero',
  'featuredProjects',
  'skillsPreview',
  'aboutPreview',
  'contactCta',
  'aboutIntro',
  'timeline',
  'listBlock',
  'educationList',
  'achievementsList',
  'textBlock',
  'dualInfo',
  'pageHeader',
];

export const MESSAGE_STATUSES = ['unread', 'read', 'archived'];

export const CONSENT_STATUSES = ['granted', 'denied', 'withdrawn'];

export const DEVICE_CATEGORIES = ['desktop', 'mobile', 'tablet', 'other'];

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isSafeUrlValue(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return ['http:', 'https:', 'mailto:'].includes(parsed.protocol);
  } catch {
    return false;
  }
}

export const emailSchema = z.string().trim().toLowerCase().email('Invalid email address');

export const safeUrlSchema = z
  .string()
  .trim()
  .refine(isSafeUrlValue, {
    message: 'URL must use http:, https:, mailto:, or a relative path starting with / or #',
  });

export const optionalSafeUrlSchema = z
  .string()
  .trim()
  .refine((val) => val === '' || isSafeUrlValue(val), {
    message: 'URL must use http:, https:, mailto:, or a relative path starting with / or #',
  })
  .optional()
  .default('');

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, 'Slug must be at least 2 characters')
  .max(120, 'Slug must be at most 120 characters')
  .regex(SLUG_REGEX, 'Slug must contain lowercase letters, numbers, and single hyphens only');

export const pageKeySchema = z.enum(PAGE_KEYS);
export const pagePublicationStatusSchema = z.enum(PAGE_PUBLICATION_STATUSES);
export const projectPublicationStatusSchema = z.enum(PROJECT_PUBLICATION_STATUSES);
export const projectStatusSchema = z.enum(PROJECT_STATUSES);
export const projectCategorySchema = z.enum(PROJECT_CATEGORIES);
export const skillCategorySchema = z.enum(SKILL_CATEGORIES);
export const sectionTypeSchema = z.enum(SECTION_TYPES);
export const messageStatusSchema = z.enum(MESSAGE_STATUSES);
export const consentStatusSchema = z.enum(CONSENT_STATUSES);
export const deviceCategorySchema = z.enum(DEVICE_CATEGORIES);
