import * as z from 'zod/mini';

import { licenseTierSchema } from '@/features/license/tiers';

const deviceStateSchema = z.enum(['PENDING', 'LICENSED', 'EXPIRED', 'REVOKED']);
export type DeviceState = z.infer<typeof deviceStateSchema>;

export const deviceBootstrapResponseSchema = z.object({
  deviceId: z.string(),
  activationCode: z.string().check(z.minLength(1)),
  credential: z.string().check(z.minLength(1)),
});
export type DeviceBootstrapResponse = z.infer<typeof deviceBootstrapResponseSchema>;

export const deviceStatusResponseSchema = z.object({
  state: deviceStateSchema,
  activationCode: z.string().check(z.minLength(1)),
  licenseExpiresAt: z.nullable(z.string()),
  // Optional so the site keeps working against a backend deployed before tiers existed.
  tier: z.nullish(licenseTierSchema),
});
export type DeviceStatusResponse = z.infer<typeof deviceStatusResponseSchema>;
