import * as z from 'zod/mini';

import { licenseTierSchema } from '@/features/license/tiers';

const instantSchema = z.string().check(z.minLength(1));

export const createLicenseRequestSchema = z.object({
  label: z.string().check(z.trim(), z.minLength(1, 'validation.license.label'), z.maxLength(200)),
  expiresAt: z.nullable(instantSchema),
  maxDevices: z.optional(
    z
      .number('validation.license.maxDevices')
      .check(z.int('validation.license.maxDevices'), z.gte(1, 'validation.license.maxDevices')),
  ),
  tier: licenseTierSchema,
});

export const grantDeviceRequestSchema = z.object({
  activationCode: z
    .string()
    .check(z.trim(), z.minLength(1, 'validation.activationCode.required'), z.maxLength(32)),
});

export const extendLicenseRequestSchema = z.object({
  expiresAt: z.nullable(instantSchema),
});

const deviceSummarySchema = z.object({
  deviceId: z.string().check(z.minLength(1)),
  activationCode: z.string().check(z.minLength(1)),
  clientLabel: z.nullable(z.string()),
  grantedAt: instantSchema,
});

export const licenseSummarySchema = z.object({
  licenseId: z.string().check(z.minLength(1)),
  label: z.string(),
  expiresAt: z.nullable(instantSchema),
  tier: licenseTierSchema,
  maxDevices: z.int().check(z.gte(1)),
  revoked: z.boolean(),
  createdAt: instantSchema,
  activeDeviceCount: z.int().check(z.gte(0)),
});

export const licenseResponseSchema = z.object({
  licenseId: z.string().check(z.minLength(1)),
  label: z.string(),
  expiresAt: z.nullable(instantSchema),
  tier: licenseTierSchema,
  maxDevices: z.int().check(z.gte(1)),
  revoked: z.boolean(),
  createdAt: instantSchema,
  devices: z.array(deviceSummarySchema),
});

const deviceStateSchema = z.enum(['PENDING', 'LICENSED', 'EXPIRED', 'REVOKED']);

export const deviceLookupResponseSchema = z.object({
  deviceId: z.string().check(z.minLength(1)),
  activationCode: z.string().check(z.minLength(1)),
  clientLabel: z.nullable(z.string()),
  state: deviceStateSchema,
  licenseId: z.nullable(z.string().check(z.minLength(1))),
  createdAt: instantSchema,
});

export type CreateLicenseRequest = z.infer<typeof createLicenseRequestSchema>;
export type GrantDeviceRequest = z.infer<typeof grantDeviceRequestSchema>;
export type ExtendLicenseRequest = z.infer<typeof extendLicenseRequestSchema>;
export type LicenseSummary = z.infer<typeof licenseSummarySchema>;
export type LicenseResponse = z.infer<typeof licenseResponseSchema>;
export type DeviceLookupResponse = z.infer<typeof deviceLookupResponseSchema>;
