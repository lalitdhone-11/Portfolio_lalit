import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const optionalUrlList = z
  .string()
  .default('http://localhost:5173')
  .transform((val) =>
    val
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean)
  )
  .refine(
    (origins) =>
      origins.length > 0 &&
      origins.every((origin) => {
        try {
          const parsed = new URL(origin);
          return parsed.protocol === 'http:' || parsed.protocol === 'https:';
        } catch {
          return false;
        }
      }),
    { message: 'CLIENT_URL must contain one or more valid http/https origin URLs' }
  );

export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(5000),
    APP_NAME: z.string().trim().min(1).default('Portfolio CMS API'),
    MONGODB_URI: z.string().trim().optional().default(''),
    CLIENT_URL: optionalUrlList,
    RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(15 * 60 * 1000),
    RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().min(1).default(100),
    JWT_SECRET: z.string().trim().optional().default(''),
    JWT_EXPIRES_IN: z.string().trim().min(1).default('1d'),
    COOKIE_NAME: z.string().trim().min(1).default('portfolio_admin_token'),
    MAX_UPLOAD_SIZE_MB: z.coerce.number().positive().max(25).default(5),
    CLOUDINARY_CLOUD_NAME: z.string().trim().optional().default(''),
    CLOUDINARY_API_KEY: z.string().trim().optional().default(''),
    CLOUDINARY_API_SECRET: z.string().trim().optional().default(''),
    RESEND_API_KEY: z.string().trim().optional().default(''),
    CONTACT_NOTIFICATION_EMAIL: z.string().trim().optional().default(''),
    CONTACT_FROM_EMAIL: z.string().trim().optional().default(''),
  })
  .superRefine((data, ctx) => {
    if (data.NODE_ENV === 'production') {
      if (!data.MONGODB_URI) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['MONGODB_URI'],
          message: 'MONGODB_URI is required in production',
        });
      }
      if (!data.JWT_SECRET || data.JWT_SECRET.length < 32) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['JWT_SECRET'],
          message: 'JWT_SECRET must be at least 32 characters in production',
        });
      }
      if (data.CLIENT_URL.some((origin) => origin === '*')) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['CLIENT_URL'],
          message: 'Wildcard CORS origins are not permitted in production',
        });
      }
    }
    if (
      data.MONGODB_URI &&
      !data.MONGODB_URI.startsWith('mongodb://') &&
      !data.MONGODB_URI.startsWith('mongodb+srv://')
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['MONGODB_URI'],
        message: 'MONGODB_URI must start with mongodb:// or mongodb+srv://',
      });
    }
  });

export function parseEnv(rawEnv = process.env) {
  const result = envSchema.safeParse(rawEnv);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }
  return result.data;
}

export const env = parseEnv(process.env);
