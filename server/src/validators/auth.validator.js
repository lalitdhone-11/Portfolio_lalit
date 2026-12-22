import { z } from 'zod';
import { emailSchema } from './common.validator.js';

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required').max(128),
});
