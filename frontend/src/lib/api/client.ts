import { deviceCredentialStorage } from '@/lib/device/deviceCredentialStorage';
import { env } from '@/lib/config/env';
import { normalizeApiError } from '@/lib/api/errors';
import { createHttpClient } from '@/lib/api/http';
import { markServerAnswered, markServerSilent, waitForServer } from '@/lib/api/serverWake';

/**
 * The single client every request goes through, so the base URL, the credential and the error shape
 * are defined once.
 *
 * Deliberately absent: anything that would log a request URL. A submitted
 * URL is exactly the kind of value that must not reach a log or a console —
 * see docs/SECURITY_BOUNDARY.md.
 */
export const apiClient = createHttpClient({
  baseUrl: env.apiBaseUrl,
  /**
   * Waits for a sleeping server, then attaches the device credential, when one is stored, as
   * `Authorization: Device <credential>`.
   *
   * A `401` response never clears the stored credential: a device that is merely unlicensed, expired,
   * or revoked still has a valid identity and must keep presenting it. Only `LicenseProvider`'s own
   * `INVALID_DEVICE_CREDENTIAL` handling ever discards it.
   */
  authorize: async () => {
    await waitForServer();
    const credential = await deviceCredentialStorage.get();
    return credential ? `Device ${credential}` : null;
  },
  onAnswer: markServerAnswered,
  onError: (error) => {
    const apiError = normalizeApiError(error);
    if (apiError.isNetworkError || apiError.code === undefined) {
      markServerSilent();
    }
    return apiError;
  },
});
