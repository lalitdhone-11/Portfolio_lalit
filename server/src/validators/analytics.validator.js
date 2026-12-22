import { z } from 'zod';
import { sanitizePagePath } from '../utils/privacy.js';

export const uuidIdSchema = z.string().trim().uuid('Identifier must be a valid UUID');

export const consentEventSchema = z
  .object({
    status: z.enum(['accepted', 'rejected']),
    visitorId: uuidIdSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.status === 'accepted' && !data.visitorId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['visitorId'],
        message: 'visitorId is required when accepting analytics consent',
      });
    }
  });

export const sessionEventSchema = z.object({
  visitorId: uuidIdSchema,
  sessionId: uuidIdSchema,
});

export const pageViewEventSchema = z.object({
  visitorId: uuidIdSchema,
  sessionId: uuidIdSchema,
  pagePath: z
    .string()
    .trim()
    .min(1)
    .max(240)
    .transform((val, ctx) => {
      const sanitized = sanitizePagePath(val);
      if (!sanitized) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Invalid or excluded page path',
        });
        return z.NEVER;
      }
      return sanitized;
    }),
  pageTitle: z.string().trim().max(160).optional().default(''),
  referrer: z.string().trim().max(500).optional().default(''),
});

export const withdrawConsentSchema = z.object({
  visitorId: uuidIdSchema,
});

export const analyticsRangeQuerySchema = z.object({
  range: z.enum(['7d', '30d', '90d', 'custom']).default('30d'),
  from: z.string().trim().optional(),
  to: z.string().trim().optional(),
});

export const analyticsSettingsUpdateSchema = z.object({
  enabled: z.boolean(),
  retentionDays: z.number().int().min(7).max(365),
});
