import type { HttpOptions } from '@/lib/api/http';
import type { Locale } from '@/lib/i18n/locale';

export interface LocaleRequestOptions {
  readonly locale?: Locale;
  readonly signal?: AbortSignal;
}

/** Adds the selected supported locale without changing the request body shape. */
export function localeRequestConfig({ locale = 'en', signal }: LocaleRequestOptions = {}): HttpOptions {
  return { headers: { 'Accept-Language': locale }, ...(signal ? { signal } : {}) };
}
