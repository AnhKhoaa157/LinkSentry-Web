import {
  clearAdminAccessToken,
  getAdminAccessToken,
  notifyAdminUnauthorized,
} from '@/features/admin/sessionStorage';
import { normalizeApiError } from '@/lib/api/errors';
import { createHttpClient, HttpError } from '@/lib/api/http';
import { markServerAnswered, waitForServer } from '@/lib/api/serverWake';
import { env } from '@/lib/config/env';

/**
 * Separate from `lib/api/client.ts`'s `apiClient`, which attaches the visitor's device credential.
 * Reusing it here would send the wrong identity to `/api/v1/admin-auth/**`. The two never share
 * storage, a client, or a 401 handler.
 */
export const adminApiClient = createHttpClient({
  baseUrl: env.apiBaseUrl,
  authorize: async () => {
    await waitForServer();
    const token = getAdminAccessToken();
    return token ? `Bearer ${token}` : null;
  },
  onAnswer: markServerAnswered,
  onError: (error) => {
    if (error instanceof HttpError && error.response?.status === 401) {
      clearAdminAccessToken();
      notifyAdminUnauthorized();
    }
    return normalizeApiError(error);
  },
});
