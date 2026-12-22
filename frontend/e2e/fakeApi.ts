import type { BrowserContext, Route } from '@playwright/test';

/** The production API host, because the Content-Security-Policy allows no other. */
export const API_ORIGIN = 'https://linksentry-web.onrender.com';

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': '*',
  'access-control-allow-methods': '*',
};

function scanData(url: string) {
  const { hostname, pathname } = new URL(url);
  const registrableDomain = hostname.split('.').slice(-2).join('.');
  const isSuspicious = registrableDomain.endsWith('.top');
  return {
    scanId: null,
    input: url,
    normalized: {
      scheme: 'https',
      host: hostname,
      asciiHost: hostname,
      registrableDomain,
      port: null,
      path: pathname,
      queryPresent: false,
      fragmentPresent: false,
    },
    score: isSuspicious ? 70 : 0,
    riskLevel: isSuspicious ? 'HIGH' : 'LOW',
    findings: isSuspicious
      ? [
          {
            ruleId: 'BRAND_DOMAIN_MISMATCH',
            severity: 'HIGH',
            points: 70,
            title: 'Tên thương hiệu nằm ngoài tên miền chính thức',
            explanation: 'Tên miền đã đăng ký không thuộc về thương hiệu này.',
            evidence: hostname,
          },
        ]
      : [],
    analyzedAt: '2026-12-22T08:00:00Z',
  };
}

/**
 * Answers every call to the API and blocks every other host. Nothing in these tests reaches the
 * network, and `strangers` shows whether the page ever tried to open a link it was given.
 */
export class FakeApi {
  /** Bodies of the POST requests, by path below `/api/v1`. */
  readonly posts: { path: string; body: unknown }[] = [];
  readonly strangers: string[] = [];
  /** While true, the host answers for a server that is still starting. */
  isAsleep = false;

  async attach(context: BrowserContext): Promise<void> {
    await context.route(
      (url) => url.hostname !== 'localhost',
      (route) => {
        const url = new URL(route.request().url());
        if (url.origin !== API_ORIGIN) {
          this.strangers.push(url.href);
          return route.abort();
        }
        return this.answer(route, url.pathname.replace('/api/v1', ''));
      },
    );
  }

  postsTo(path: string): unknown[] {
    return this.posts.filter((post) => post.path === path).map((post) => post.body);
  }

  private answer(route: Route, path: string): Promise<void> {
    const request = route.request();
    if (request.method() === 'OPTIONS') {
      return route.fulfill({ status: 204, headers: CORS });
    }
    if (this.isAsleep) {
      return route.fulfill({ status: 502, contentType: 'text/html', body: 'starting' });
    }
    const body: unknown = request.method() === 'POST' ? request.postDataJSON() : null;
    if (request.method() === 'POST') {
      this.posts.push({ path, body });
    }
    const json = this.reply(path, body);
    return json === null
      ? route.fulfill({ status: 404, headers: CORS, json: {} })
      : route.fulfill({ status: 200, headers: CORS, json });
  }

  private reply(path: string, body: unknown): object | null {
    const meta = { engineVersion: '0.5.0' };
    switch (path) {
      case '/health':
        return { status: 'UP', service: 'linksentry-api' };
      case '/devices':
      case '/devices/me':
        return {
          deviceId: '00000000-0000-4000-8000-000000000000',
          activationCode: 'TEST-CODE',
          credential: 'test-credential',
          state: 'PENDING',
          licenseExpiresAt: null,
        };
      case '/scans':
        return { data: scanData((body as { url: string }).url), meta };
      case '/scans/batch':
        return {
          data: {
            results: (body as { urls: string[] }).urls.map((url, index) => ({
              index,
              status: 'COMPLETE',
              result: scanData(url),
            })),
          },
          meta,
        };
      case '/chat':
        return { data: { reply: 'Điểm càng cao thì link càng có nhiều dấu hiệu đáng ngờ.' } };
      default:
        return null;
    }
  }
}
