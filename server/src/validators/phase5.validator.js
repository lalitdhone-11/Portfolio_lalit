import { z } from 'zod';
import {
  emailSchema,
  projectCategorySchema,
  projectPublicationStatusSchema,
  skillCategorySchema,
  messageStatusSchema,
} from './common.validator.js';

export const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

export const reorderSchema = z.object({
  items: z
    .array(
      z.object({
        id: objectIdSchema,
        displayOrder: z.number().int().min(0).max(10000),
      })
    )
    .min(1, 'At least one item is required for reordering')
    .max(200),
});

export const projectPublishSchema = z.object({
  publicationStatus: projectPublicationStatusSchema,
});

export const projectFeatureSchema = z.object({
  featured: z.boolean(),
});

export const messageStatusUpdateSchema = z.object({
  status: messageStatusSchema,
});

export const contactSubmitSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: emailSchema,
  subject: z.string().trim().min(2, 'Subject must be at least 2 characters').max(160),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(4000),
  // Optional honeypot field for basic spam protection (must stay empty for real users)
  website: z.string().max(200).optional().default(''),
});

const booleanQueryParam = z
  .enum(['true', 'false'])
  .transform((val) => val === 'true')
  .optional();

export const publicProjectsQuerySchema = z.object({
  category: projectCategorySchema.optional(),
  featured: booleanQueryParam,
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export const adminProjectsQuerySchema = z.object({
  category: projectCategorySchema.optional(),
  publicationStatus: projectPublicationStatusSchema.optional(),
  featured: booleanQueryParam,
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const adminSkillsQuerySchema = z.object({
  category: skillCategorySchema.optional(),
  isVisible: booleanQueryParam,
});

export const adminMessagesQuerySchema = z.object({
  status: messageStatusSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
