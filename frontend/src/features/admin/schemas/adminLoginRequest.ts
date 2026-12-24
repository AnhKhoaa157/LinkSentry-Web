import * as z from 'zod/mini';

export const adminLoginRequestSchema = z.object({
  username: z.string().check(z.trim(), z.minLength(1, 'validation.username.required'), z.maxLength(120)),
  password: z.string().check(z.minLength(1, 'validation.password.required'), z.maxLength(72)),
});
