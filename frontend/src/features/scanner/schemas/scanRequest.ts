import * as z from 'zod/mini';

/**
 * Client-side input validation, mirroring the backend's rules
 * (`docs/API_CONTRACT.md`) so feedback is instant.
 *
 * This is a convenience, never a security control: the backend re-validates and
 * re-normalises every submission regardless of what passes here.
 */
export const scanRequestSchema = z.object({
  url: z.string().check(
    z.minLength(1, 'validation.url.required'),
    z.maxLength(2048, 'validation.url.maxLength'),
    z.refine((value) => value === value.trim(), 'validation.url.trim'),
    z.refine((value) => /^https?:\/\//i.test(value), 'validation.url.scheme'),
    // No browser opens it, so it must not cost one of the free scans.
    z.refine((value) => URL.canParse(value), 'validation.url.server'),
  ),
});
