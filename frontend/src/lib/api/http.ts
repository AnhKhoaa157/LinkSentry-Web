/** The few things the API needs from an HTTP client, on top of `fetch`. */

export interface HttpOptions {
  /** Added to the address; entries without a value are left out. */
  readonly params?: Readonly<Record<string, string | number | undefined>>;
  readonly headers?: Readonly<Record<string, string>>;
  readonly signal?: AbortSignal;
  /** How long to wait for the whole answer, in milliseconds. */
  readonly timeout?: number;
}

export interface HttpResponse<T> {
  readonly data: T;
}

export interface HttpClient {
  get<T>(path: string, options?: HttpOptions): Promise<HttpResponse<T>>;
  post<T>(path: string, body?: unknown, options?: HttpOptions): Promise<HttpResponse<T>>;
}

/** A failed request. It holds nothing of what was sent, so that nothing private can end up in a log or a cache. */
export class HttpError extends Error {
  /** What the server answered, or nothing when no answer came. */
  readonly response: { readonly status: number; readonly data: unknown } | undefined;

  constructor(response?: { readonly status: number; readonly data: unknown }) {
    super(response === undefined ? 'Network Error' : 'Request failed');
    this.name = 'HttpError';
    this.response = response;
  }
}

interface HttpClientSettings {
  readonly baseUrl: string;
  /** Runs before each request and gives its `Authorization` header, if it has one. */
  readonly authorize?: () => Promise<string | null>;
  readonly onAnswer?: () => void;
  /** Turns a failure into what the caller gets instead. */
  readonly onError?: (error: unknown) => unknown;
}

const DEFAULT_TIMEOUT_MS = 10_000;

export function createHttpClient({ baseUrl, authorize, onAnswer, onError }: HttpClientSettings): HttpClient {
  async function request<T>(method: string, path: string, body: unknown, options: HttpOptions = {}) {
    try {
      const headers: Record<string, string> = { Accept: 'application/json', ...options.headers };
      const authorization = await authorize?.();
      if (authorization) {
        headers['Authorization'] = authorization;
      }
      if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
      }
      const init: RequestInit = { method, headers, credentials: 'omit' };
      if (body !== undefined) {
        init.body = JSON.stringify(body);
      }
      const data = await send(baseUrl + path + queryOf(options.params), init, options);
      onAnswer?.();
      return { data: data as T };
    } catch (error) {
      throw onError === undefined ? error : onError(error);
    }
  }

  return {
    get: (path, options) => request('GET', path, undefined, options),
    post: (path, body, options) => request('POST', path, body, options),
  };
}

async function send(
  url: string,
  init: RequestInit,
  { signal, timeout = DEFAULT_TIMEOUT_MS }: HttpOptions,
): Promise<unknown> {
  // Phones from before 2024 have no `AbortSignal.any`.
  const controller = new AbortController();
  const stop = () => controller.abort();
  const timer = setTimeout(stop, timeout);
  signal?.addEventListener('abort', stop);
  try {
    if (signal?.aborted) {
      throw new HttpError();
    }
    const response = await fetch(url, { ...init, signal: controller.signal });
    const data = parsed(await response.text());
    if (!response.ok) {
      throw new HttpError({ status: response.status, data });
    }
    return data;
  } catch (error) {
    throw error instanceof HttpError ? error : new HttpError();
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', stop);
  }
}

/** An answer that is not JSON comes from a host in front of the API, and stays text. */
function parsed(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function queryOf(params: HttpOptions['params'] = {}): string {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined) {
      query.set(name, String(value));
    }
  }
  const written = query.toString();
  return written === '' ? '' : `?${written}`;
}
