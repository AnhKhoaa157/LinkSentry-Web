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
            evidence: 'Tên miền chính thức của Vietcombank: vietcombank.com.vn',
          },
        ]
      : [],
    analyzedAt: '2026-12-22T08:00:00Z',
  };
}

const HISTORY = [
  {
    host: 'vietcombank.com.vn.xac-minh-tai-khoan.top',
    domain: 'xac-minh-tai-khoan.top',
    score: 70,
    riskLevel: 'HIGH',
  },
  { host: 'vietcombank.com.vn', domain: 'vietcombank.com.vn', score: 0, riskLevel: 'LOW' },
].map(({ host, domain, score, riskLevel }, index) => ({
  scanId: `00000000-0000-4000-8000-00000000000${index + 1}`,
  displayValue: `https://${host}/`,
  registrableDomain: domain,
  score,
  riskLevel,
  findingCount: score > 0 ? 1 : 0,
  analyzedAt: '2026-12-22T08:00:00Z',
}));

/**
 * Answers every call to the API and blocks every other host. Nothing in these tests reaches the
 * network, and `strangers` shows whether the page ever tried to open a link it was given.
 */
export class FakeApi {
  /** Bodies of the POST requests, by path below `/api/v1`. */
  readonly posts: { path: string; body: unknown }[] = [];
  readonly strangers: string[] = [];
  /** While true, the device has no free scans left. */
  isOutOfScans = false;
  /** While true, the host answers for a server that is still starting. */
  isAsleep = false;
  /** While true, this installation has a licence, which opens the history. */
  isLicensed = false;
  private licenses: { licenseId: string; devices: object[] }[] = [];

  async attach(context: BrowserContext): Promise<void> {
    await context.route(
      (url) => url.protocol.startsWith('http') && url.hostname !== 'localhost',
      (route) => {
        const url = new URL(route.request().url());
        if (url.origin !== API_ORIGIN) {
          this.strangers.push(url.href);
          return route.abort();
        }
        return this.answer(route, url);
      },
    );
  }

  postsTo(path: string): unknown[] {
    return this.posts.filter((post) => post.path === path).map((post) => post.body);
  }

  private answer(route: Route, url: URL): Promise<void> {
    const request = route.request();
    const path = url.pathname.replace('/api/v1', '');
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
    if (this.isOutOfScans && path === '/scans') {
      const json = { code: 'ANONYMOUS_TRIAL_EXHAUSTED', message: 'No free scans left' };
      return route.fulfill({ status: 429, headers: CORS, json });
    }
    const json = request.method() === 'GET' ? this.replyToGet(path, url) : this.replyToPost(path, body);
    return json === null
      ? route.fulfill({ status: 404, headers: CORS, json: {} })
      : route.fulfill({ status: 200, headers: CORS, json });
  }

  private replyToGet(path: string, { searchParams }: URL): object | null {
    const meta = { retentionDays: 30 };
    switch (path) {
      case '/health':
        return { status: 'UP', service: 'linksentry-api' };
      case '/devices/me':
        return this.device();
      case '/scans': {
        const risk = searchParams.get('riskLevel');
        const items = HISTORY.filter((item) => risk === null || item.riskLevel === risk);
        // Two pages, so that "load more" has something to load.
        return searchParams.has('cursor')
          ? { data: { items: items.slice(1), nextCursor: null }, meta }
          : { data: { items: items.slice(0, 1), nextCursor: items.length > 1 ? 'page-2' : null }, meta };
      }
      case '/scans/insights':
        return {
          data: {
            windowDays: Number(searchParams.get('windowDays') ?? 30),
            totalScans: 2,
            scansLast7Days: 2,
            previous7Days: 0,
            riskDistribution: { LOW: 1, MODERATE: 0, HIGH: 1, CRITICAL: 0 },
            topFindings: [{ ruleId: 'BRAND_DOMAIN_MISMATCH', title: 'Mạo danh thương hiệu', count: 1 }],
          },
          meta,
        };
      case '/admin-auth/session':
        return { expiresAt: '2027-01-01T00:00:00Z', admin: { username: 'admin' } };
      case '/admin/licenses':
        return this.licenses.map(({ devices, ...license }) => ({
          ...license,
          activeDeviceCount: devices.length,
        }));
      case '/admin/licenses/license-1':
        return this.licenses[0] ?? null;
      default:
        return null;
    }
  }

  private replyToPost(path: string, body: unknown): object | null {
    const meta = { engineVersion: '0.5.0' };
    switch (path) {
      case '/devices':
        return this.device();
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
      case '/admin-auth/login':
        return {
          accessToken: 'test-admin-token',
          tokenType: 'Bearer',
          expiresAt: '2027-01-01T00:00:00Z',
          admin: { username: (body as { username: string }).username },
        };
      case '/admin/licenses': {
        const { label, tier } = body as { label: string; tier: string };
        const license = {
          licenseId: 'license-1',
          label,
          tier,
          expiresAt: null,
          maxDevices: 3,
          revoked: false,
          createdAt: '2026-12-22T08:00:00Z',
          devices: [],
        };
        this.licenses = [license];
        return license;
      }
      default:
        return null;
    }
  }

  private device(): object {
    return {
      deviceId: '00000000-0000-4000-8000-000000000000',
      activationCode: 'TEST-CODE',
      credential: 'test-credential',
      state: this.isLicensed ? 'LICENSED' : 'PENDING',
      licenseExpiresAt: null,
      tier: this.isLicensed ? 'PLUS' : null,
    };
  }
}
