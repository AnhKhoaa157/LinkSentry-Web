import * as z from 'zod/mini';

import { HttpError } from '@/lib/api/http';

/** The backend's error envelope. Mirrors docs/API_CONTRACT.md. */
export const apiErrorSchema = z.object({
  code: z.string(),
  message: z.string(),
  fieldErrors: z.optional(z.record(z.string(), z.string())),
  traceId: z.optional(z.string()),
  timestamp: z.optional(z.string()),
});

export type ApiError = z.infer<typeof apiErrorSchema>;

/** What the UI needs to know about a failed request. */
export interface NormalizedApiError {
  /** Message safe to show a user. */
  readonly message: string;
  /** Machine-readable code when the backend supplied one. */
  readonly code: string | undefined;
  /** Per-field validation messages when the backend supplied them. */
  readonly fieldErrors: Readonly<Record<string, string>> | undefined;
  /** True when the request never reached the server. */
  readonly isNetworkError: boolean;
}

const NETWORK_MESSAGE = 'Could not reach the LinkSentry server. Check your connection and try again.';
const UNEXPECTED_MESSAGE = 'Something went wrong. Please try again.';

function isNormalizedApiError(error: unknown): error is NormalizedApiError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof error.message === 'string' &&
    'isNetworkError' in error &&
    typeof error.isNetworkError === 'boolean'
  );
}

/** The same shape for an error the backend reports inside a successful answer, as for one link of several. */
export function fromApiError({ message, code, fieldErrors }: ApiError): NormalizedApiError {
  return { message, code, fieldErrors, isNetworkError: false };
}

/**
 * Turns anything a failed request can throw into one predictable shape.
 *
 * Components should never inspect an `HttpError` directly: doing so leaks HTTP
 * detail into the view layer and makes every error branch a special case.
 */
export function normalizeApiError(error: unknown): NormalizedApiError {
  if (isNormalizedApiError(error)) {
    return error;
  }

  if (error instanceof HttpError) {
    if (!error.response) {
      return {
        message: NETWORK_MESSAGE,
        code: 'NETWORK_ERROR',
        fieldErrors: undefined,
        isNetworkError: true,
      };
    }

    const parsed = apiErrorSchema.safeParse(error.response.data);
    if (parsed.success) {
      return fromApiError(parsed.data);
    }
  }

  return {
    message: UNEXPECTED_MESSAGE,
    code: undefined,
    fieldErrors: undefined,
    isNetworkError: false,
  };
}
