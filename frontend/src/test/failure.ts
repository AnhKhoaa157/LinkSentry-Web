import { HttpError } from '@/lib/api/http';

/** What a request ends with when the server answers with an error. */
export function failure(status: number, data: unknown): HttpError {
  return new HttpError({ status, data });
}
