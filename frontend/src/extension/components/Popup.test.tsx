import { screen, waitFor, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Popup } from '@/extension/components/Popup';
import { bootstrapDevice } from '@/features/license/api/device';
import { LicenseProvider } from '@/features/license/context/LicenseProvider';
import type { DeviceBootstrapResponse } from '@/features/license/schemas/deviceResponse';
import { apiClient } from '@/lib/api/client';
import { createQueryClient } from '@/lib/api/queryClient';
import { env } from '@/lib/config/env';
import { LocaleProvider } from '@/lib/i18n/LocaleProvider';
import { ThemeProvider } from '@/lib/theme/ThemeProvider';
import { renderWithProviders } from '@/test/renderWithProviders';
import { HttpError } from '@/lib/api/http';
import { failure } from '@/test/failure';

function stubActiveTab(url: string | undefined) {
  const tabs = url === undefined ? [{}] : [{ url }];
  const query = vi.fn().mockResolvedValue(tabs);
  const create = vi.fn().mockResolvedValue({});
  vi.stubGlobal('chrome', { tabs: { query, create } });
  return query;
}

/** Like stubActiveTab, plus a link parked by the "Check this link" context-menu item. */
function stubActiveTabWithPendingLink(
  url: string,
  {
    signs = [],
    phones = [],
    ...links
  }: {
    urls: string[];
    expiresAt: number;
    signs?: string[];
    stories?: Record<string, string>;
    phones?: string[];
    sender?: string;
    code?: string;
    isMessage?: boolean;
  },
) {
  const pending = { ...links, signs, phones };
  const query = vi.fn().mockResolvedValue([{ url }]);
  const create = vi.fn().mockResolvedValue({});
  const session = {
    get: vi.fn().mockResolvedValue({ 'linksentry.pendingLinkScan': pending }),
    remove: vi.fn().mockResolvedValue(undefined),
  };
  const action = { setBadgeText: vi.fn().mockResolvedValue(undefined) };
  vi.stubGlobal('chrome', { tabs: { query, create }, storage: { session }, action });
  return { query, session, action };
}

const SCAN_URL =
  'https://scan-user:scan-password@login.example.com.security-check.invalid/account?token=query-sentinel#fragment-sentinel';
const RAW_URL_SENTINELS = [
  'scan-user:scan-password@',
  'login.example.com.security-check.invalid',
  'token=query-sentinel',
  'fragment-sentinel',
  SCAN_URL,
];

const validTrialScanResponse = {
  data: {
    scanId: null,
    input: 'https://login.example.com.security-check.invalid/account',
    normalized: {
      scheme: 'https',
      host: 'login.example.com.security-check.invalid',
      asciiHost: 'login.example.com.security-check.invalid',
      registrableDomain: 'security-check.invalid',
      port: null,
      path: '/account',
      queryPresent: true,
      fragmentPresent: true,
    },
    score: 55,
    riskLevel: 'HIGH',
    findings: [
      {
        ruleId: 'SUSPICIOUS_KEYWORDS',
        severity: 'MEDIUM',
        points: 20,
        title: 'Subdomain uses a sensitive-sounding word',
        explanation: 'A subdomain contains a word commonly used in credential phishing.',
        evidence: null,
      },
    ],
    analyzedAt: '2026-08-18T00:00:00Z',
  },
  meta: { engineVersion: '0.1.0' },
};

const validScanResponse = {
  data: {
    scanId: '2ce16fb9-d52d-4310-8d45-a4e48f31889e',
    input: 'https://login.example.com.security-check.invalid/account',
    normalized: {
      scheme: 'https',
      host: 'login.example.com.security-check.invalid',
      asciiHost: 'login.example.com.security-check.invalid',
      registrableDomain: 'security-check.invalid',
      port: null,
      path: '/account',
      queryPresent: true,
      fragmentPresent: true,
    },
    score: 55,
    riskLevel: 'HIGH',
    findings: [
      {
        ruleId: 'SUSPICIOUS_KEYWORDS',
        severity: 'MEDIUM',
        points: 20,
        title: 'Subdomain uses a sensitive-sounding word',
        explanation: 'A subdomain contains a word commonly used in credential phishing.',
        evidence: null,
      },
    ],
    analyzedAt: '2026-08-18T00:00:00Z',
  },
  meta: { engineVersion: '0.1.0' },
};

const scanButton = () => screen.getByRole('button', { name: /scan this tab|scan again|scanning/i });
const configuredWebAppUrl = 'https://link-sentry-web.vercel.app';

function setConfiguredWebAppUrl(value: string | null) {
  (env as unknown as { webAppUrl: string | null }).webAppUrl = value;
}

function renderPopupWithQueryClient() {
  const queryClient = createQueryClient();
  const rendered = render(
    <ThemeProvider syncBrowserChrome={false}>
      <LocaleProvider>
        <QueryClientProvider client={queryClient}>
          <LicenseProvider clientLabel="extension">
            <Popup />
          </LicenseProvider>
        </QueryClientProvider>
      </LocaleProvider>
    </ThemeProvider>,
  );

  return { ...rendered, queryClient };
}

describe('Popup', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    setConfiguredWebAppUrl(configuredWebAppUrl);
  });

  it('shows a ready state and enables scanning for a normal https tab, without revealing the URL', async () => {
    stubActiveTab(SCAN_URL);

    const { queryClient } = renderPopupWithQueryClient();

    await waitFor(() => expect(scanButton()).toBeEnabled());
    expect(screen.getByText('Ready to scan the current tab.')).toHaveAttribute('data-phase', 'ready');
    for (const sentinel of RAW_URL_SENTINELS) {
      expect(document.body.innerHTML).not.toContain(sentinel);
    }
    expect(queryClient.getMutationCache().getAll()).toHaveLength(0);
  });

  it('uses the shared logo and exposes the light/dark theme control', async () => {
    stubActiveTab(SCAN_URL);
    localStorage.setItem('linksentry.theme', 'light');
    const user = userEvent.setup();

    const { container } = renderPopupWithQueryClient();

    expect(container.querySelector('.popup-brand-mark')).toHaveAttribute('src', './icons/logo-mark.png');
    expect(document.documentElement).toHaveClass('light');

    await user.click(screen.getByRole('button', { name: /switch to dark theme/i }));

    expect(document.documentElement).toHaveClass('dark');
    expect(localStorage.getItem('linksentry.theme')).toBe('dark');
  });

  it('opens only the configured LinkSentry homepage in a new tab', async () => {
    stubActiveTab(SCAN_URL);
    const user = userEvent.setup();

    renderWithProviders(<Popup />);
    await user.click(screen.getByRole('button', { name: 'Open LinkSentry Web' }));

    expect(chrome.tabs.create).toHaveBeenCalledOnce();
    expect(chrome.tabs.create).toHaveBeenCalledWith({ url: 'https://link-sentry-web.vercel.app' });
  });

  it('renders the history shortcut and same-license explanation in English and Vietnamese', async () => {
    stubActiveTab(SCAN_URL);
    const user = userEvent.setup();

    renderWithProviders(<Popup />);

    expect(screen.getByRole('button', { name: 'View scan history' })).toBeInTheDocument();
    expect(
      screen.getByText(
        'The web and extension must use devices assigned to the same license to share scan history.',
      ),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'VI' }));

    expect(screen.getByRole('button', { name: 'Xem lịch sử' })).toBeInTheDocument();
    expect(
      screen.getByText('Trang web và tiện ích phải dùng cùng một giấy phép thì mới thấy chung lịch sử.'),
    ).toBeInTheDocument();
  });

  it('opens exactly the configured history URL without transferring scan data', async () => {
    stubActiveTab(SCAN_URL);
    const user = userEvent.setup();

    renderWithProviders(<Popup />);
    await user.click(screen.getByRole('button', { name: 'View scan history' }));

    expect(chrome.tabs.create).toHaveBeenCalledOnce();
    expect(chrome.tabs.create).toHaveBeenCalledWith({ url: `${configuredWebAppUrl}/history` });

    const openedUrl = (chrome.tabs.create as ReturnType<typeof vi.fn>).mock.calls[0]?.[0]?.url;
    expect(openedUrl).toBe(`${configuredWebAppUrl}/history`);
    for (const sentinel of RAW_URL_SENTINELS) {
      expect(openedUrl).not.toContain(sentinel);
    }
    expect(openedUrl).not.toMatch(/scanId|device|activation|credential|license/i);
  });

  it('shows a safe localized error and does not open a tab when the web URL is missing', async () => {
    setConfiguredWebAppUrl(null);
    stubActiveTab(SCAN_URL);
    const user = userEvent.setup();

    renderWithProviders(<Popup />);
    await user.click(screen.getByRole('button', { name: 'View scan history' }));

    expect(chrome.tabs.create).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'The official LinkSentry Web address is not configured, so this action is unavailable.',
    );
    for (const sentinel of RAW_URL_SENTINELS) {
      expect(document.body.innerHTML).not.toContain(sentinel);
    }
  });

  it.each([
    'chrome://newtab/',
    'chrome://extensions/',
    'edge://settings/',
    'file:///C:/secrets.txt',
    'about:blank',
  ])('shows an unsupported state and makes no request for %s', async (url) => {
    stubActiveTab(url);
    const postSpy = vi.spyOn(apiClient, 'post');
    const user = userEvent.setup();

    renderWithProviders(<Popup />);

    await waitFor(() => expect(screen.getByText(/cannot be analyzed/i)).toBeInTheDocument());
    expect(scanButton()).toBeDisabled();

    // Even an explicit click on the disabled control must never reach the API.
    await user.click(scanButton());
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('scans a link handed over by the context menu as soon as it opens, without rendering it', async () => {
    const { session, action } = stubActiveTabWithPendingLink('https://mail.example.com/inbox', {
      urls: [SCAN_URL],
      expiresAt: Date.now() + 30_000,
    });
    const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue({ data: validTrialScanResponse });

    renderWithProviders(<Popup />);

    expect(await screen.findByText('Showing the result for the link you selected.')).toBeInTheDocument();
    expect(postSpy).toHaveBeenCalledOnce();
    expect(postSpy).toHaveBeenCalledWith(
      '/api/v1/scans',
      { url: SCAN_URL },
      { headers: { 'Accept-Language': 'en' } },
    );
    expect(session.remove).toHaveBeenCalledWith('linksentry.pendingLinkScan');
    expect(action.setBadgeText).toHaveBeenCalledWith({ text: '' });
    expect(screen.getByText('Selected link')).toBeInTheDocument();
    expect(screen.getByText('Subdomain uses a sensitive-sounding word')).toBeInTheDocument();
    // The next explicit action scans the tab, not the link again.
    await waitFor(() => expect(scanButton()).toHaveTextContent('Scan this tab'));
    for (const sentinel of RAW_URL_SENTINELS) {
      expect(document.body.innerHTML).not.toContain(sentinel);
    }
    postSpy.mockReset();
  });

  it('scans several links of a selected text together and opens the riskiest one', async () => {
    stubActiveTabWithPendingLink('https://mail.example.com/inbox', {
      urls: ['https://vietcombank.com.vn/ho-tro', SCAN_URL, 'https://a.example/1', 'https://b.example/2'],
      expiresAt: Date.now() + 30_000,
    });
    const { data } = validTrialScanResponse;
    const genuine = {
      ...data,
      score: 0,
      riskLevel: 'LOW',
      findings: [],
      normalized: { ...data.normalized, registrableDomain: 'vietcombank.com.vn' },
    };
    const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue({
      data: {
        data: {
          results: [
            { index: 0, status: 'COMPLETE', result: genuine },
            { index: 1, status: 'COMPLETE', result: data },
            {
              index: 2,
              status: 'FAILED',
              error: {
                code: 'ANONYMOUS_TRIAL_EXHAUSTED',
                message: 'No trial scans left today.',
                traceId: 'trace-1',
                timestamp: '2026-08-18T00:00:00Z',
              },
            },
          ],
        },
        meta: { engineVersion: '0.5.0' },
      },
    });
    const user = userEvent.setup();

    renderWithProviders(<Popup />);

    const risky = await screen.findByRole('button', { name: /security-check\.invalid/ });
    const safeLooking = screen.getByRole('button', { name: /vietcombank\.com\.vn/ });
    // A trial installation may scan three links at once.
    expect(postSpy).toHaveBeenCalledExactlyOnceWith(
      '/api/v1/scans/batch',
      { urls: ['https://vietcombank.com.vn/ho-tro', SCAN_URL, 'https://a.example/1'] },
      expect.objectContaining({ headers: { 'Accept-Language': 'en' } }),
    );
    expect(screen.getByText('Showing the links in the text you selected.')).toBeInTheDocument();
    expect(screen.getByText(/only the first 3 links were scanned; 1 more/i)).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Your free trial scan allowance is used up for now.');
    expect(risky).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Subdomain uses a sensitive-sounding word')).toBeInTheDocument();
    for (const sentinel of [...RAW_URL_SENTINELS, '/ho-tro', 'a.example', 'b.example']) {
      expect(document.body.innerHTML).not.toContain(sentinel);
    }

    await user.click(safeLooking);
    expect(safeLooking).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByText('Subdomain uses a sensitive-sounding word')).not.toBeInTheDocument();

    // Scanning the tab puts the selection away.
    postSpy.mockResolvedValue({ data: validTrialScanResponse });
    await user.click(scanButton());
    expect(await screen.findByText('Current tab')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /vietcombank\.com\.vn/ })).not.toBeInTheDocument();
  });

  it('says why nothing could be scanned in a selected text', async () => {
    stubActiveTabWithPendingLink('https://mail.example.com/inbox', {
      urls: ['https://a.example/1', 'https://b.example/2'],
      expiresAt: Date.now() + 30_000,
    });
    vi.spyOn(apiClient, 'post').mockRejectedValue(
      failure(429, {
        code: 'RATE_LIMITED',
        message: 'Too many requests.',
        traceId: 'trace-1',
        timestamp: '2026-08-18T00:00:00Z',
      }),
    );

    renderWithProviders(<Popup />);

    expect(await screen.findByRole('alert')).toHaveTextContent(/too many/i);
    await waitFor(() => expect(scanButton()).toBeEnabled());
  });

  it('says when the selected text holds no link', async () => {
    stubActiveTabWithPendingLink('https://mail.example.com/inbox', {
      urls: [],
      expiresAt: Date.now() + 30_000,
    });
    const postSpy = vi.spyOn(apiClient, 'post');

    renderWithProviders(<Popup />);

    expect(await screen.findByText(/no link found in the text you selected/i)).toBeInTheDocument();
    await waitFor(() => expect(scanButton()).toBeEnabled());
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('asks questions about a selected message in which nothing stands out', async () => {
    stubActiveTabWithPendingLink('https://mail.example.com/inbox', {
      urls: [],
      isMessage: true,
      expiresAt: Date.now() + 30_000,
    });
    const user = userEvent.setup();

    renderWithProviders(<Popup />);

    expect(await screen.findByRole('heading', { name: 'No familiar sign found' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'See common scams' }));
    expect(chrome.tabs.create).toHaveBeenCalledExactlyOnceWith({ url: `${configuredWebAppUrl}/scams` });
  });

  it('points out the signs of a selected text that holds no link, and leads to the help page', async () => {
    stubActiveTabWithPendingLink('https://mail.example.com/inbox', {
      urls: [],
      signs: ['pay', 'relative'],
      stories: { relative: 'relative' },
      expiresAt: Date.now() + 30_000,
    });
    const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue({ data: validTrialScanResponse });
    const user = userEvent.setup();

    renderWithProviders(<Popup />);

    expect(await screen.findByText(/no link found in the text you selected, but/i)).toBeInTheDocument();
    expect(screen.getByText('It asks for a transfer, a deposit or a fee.')).toBeInTheDocument();
    expect(
      screen.getByText('It claims to be someone you know with a new number or an emergency.'),
    ).toBeInTheDocument();
    expect(postSpy).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: /already clicked or typed something/i }));
    expect(chrome.tabs.create).toHaveBeenCalledExactlyOnceWith({ url: `${configuredWebAppUrl}/help#paid` });

    await user.click(screen.getByRole('button', { name: /read about this scam/i }));
    expect(chrome.tabs.create).toHaveBeenLastCalledWith({ url: `${configuredWebAppUrl}/scams#relative` });

    // Scanning the tab puts the message away.
    await user.click(scanButton());
    expect(await screen.findByText('Subdomain uses a sensitive-sounding word')).toBeInTheDocument();
    expect(screen.queryByText('Look closely at this')).not.toBeInTheDocument();
  });

  it('explains a selected phone number without sending it', async () => {
    stubActiveTabWithPendingLink('https://mail.example.com/inbox', {
      urls: [],
      phones: ['+85512345678'],
      expiresAt: Date.now() + 30_000,
    });
    const postSpy = vi.spyOn(apiClient, 'post');

    renderWithProviders(<Popup />);

    expect(await screen.findByText('+85512345678')).toBeInTheDocument();
    expect(screen.getByText(/this is a foreign number \(cambodia\)/i)).toBeInTheDocument();
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('does not call a selected card number a phone number', async () => {
    stubActiveTabWithPendingLink('https://mail.example.com/inbox', {
      urls: [],
      phones: ['4111111111111111'],
      expiresAt: Date.now() + 30_000,
    });

    renderWithProviders(<Popup />);

    expect(await screen.findByText('The digits you selected')).toBeInTheDocument();
    expect(screen.queryByText('Phone numbers in this message')).not.toBeInTheDocument();
  });

  it('explains a selected address at a free mail service without sending it', async () => {
    stubActiveTabWithPendingLink('https://mail.example.com/inbox', {
      urls: [],
      sender: 'gmail.com',
      expiresAt: Date.now() + 30_000,
    });
    const postSpy = vi.spyOn(apiClient, 'post');

    renderWithProviders(<Popup />);

    expect(await screen.findByRole('heading', { name: /^gmail\.com is a free mail/ })).toBeInTheDocument();
    expect(screen.getByText(/no link to score/i)).toBeInTheDocument();
    expect(screen.getByText('Selected text')).toBeInTheDocument();
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('scores the domain of a selected address, and says so', async () => {
    stubActiveTabWithPendingLink('https://mail.example.com/inbox', {
      urls: ['https://vcb-xt.top'],
      sender: 'vcb-xt.top',
      expiresAt: Date.now() + 30_000,
    });
    const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue({ data: validTrialScanResponse });
    const user = userEvent.setup();

    renderWithProviders(<Popup />);

    expect(await screen.findByText(/^showing the result for the domain of/i)).toBeInTheDocument();
    expect(postSpy.mock.calls[0]?.[1]).toEqual({ url: 'https://vcb-xt.top' });
    expect(screen.getByText(/scores only the part after the @/i)).toBeInTheDocument();

    // Scanning the tab puts the address away.
    await user.click(scanButton());
    expect(await screen.findByText('Current tab')).toBeInTheDocument();
    expect(screen.queryByText(/scores only the part after the @/i)).not.toBeInTheDocument();
  });

  it('explains a payment code that it cannot read', async () => {
    stubActiveTabWithPendingLink('https://mail.example.com/inbox', {
      urls: [],
      code: '000201',
      expiresAt: Date.now() + 30_000,
    });
    renderWithProviders(<Popup />);

    expect(await screen.findByText(/bank transfer or payment code/i)).toBeInTheDocument();
  });

  it('shows the signs of a selected text beside the result of its only link', async () => {
    stubActiveTabWithPendingLink('https://mail.example.com/inbox', {
      urls: [SCAN_URL],
      signs: ['threat'],
      expiresAt: Date.now() + 30_000,
    });
    vi.spyOn(apiClient, 'post').mockResolvedValue({ data: validTrialScanResponse });

    renderWithProviders(<Popup />);

    expect(await screen.findByText('Subdomain uses a sensitive-sounding word')).toBeInTheDocument();
    expect(screen.getByText('Look closely at this')).toBeInTheDocument();
  });

  it('says that a low score is about the link alone when the selected text has signs', async () => {
    stubActiveTabWithPendingLink('https://mail.example.com/inbox', {
      urls: [SCAN_URL],
      signs: ['threat'],
      expiresAt: Date.now() + 30_000,
    });
    const low = { ...validTrialScanResponse.data, score: 0, riskLevel: 'LOW', findings: [] };
    vi.spyOn(apiClient, 'post').mockResolvedValue({ data: { ...validTrialScanResponse, data: low } });

    renderWithProviders(<Popup />);

    expect(await screen.findByText('Low score, but look closely')).toBeInTheDocument();
    expect(screen.queryByText(/No clear sign was found/)).not.toBeInTheDocument();
  });

  it('sets the installation up before it scans a link handed over by the context menu', async () => {
    let finishSetup: ((response: DeviceBootstrapResponse) => void) | undefined;
    vi.mocked(bootstrapDevice).mockReturnValueOnce(
      new Promise((resolve) => {
        finishSetup = resolve;
      }),
    );
    const { session } = stubActiveTabWithPendingLink(SCAN_URL, {
      urls: [SCAN_URL],
      expiresAt: Date.now() + 30_000,
    });
    const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue({ data: validTrialScanResponse });

    renderWithProviders(<Popup />);
    await waitFor(() => expect(session.remove).toHaveBeenCalled());
    await waitFor(() => expect(scanButton()).toHaveTextContent(/scanning/i));
    expect(postSpy).not.toHaveBeenCalled();

    // Without a credential the trial scan would be refused.
    finishSetup?.({ deviceId: 'device-1', activationCode: 'AAAA-BBBB', credential: 'credential-1' });
    expect(await screen.findByText('Showing the result for the link you selected.')).toBeInTheDocument();
    expect(postSpy).toHaveBeenCalledOnce();
  });

  it('ignores an expired context-menu hand-off and waits for an explicit click', async () => {
    const { session } = stubActiveTabWithPendingLink(SCAN_URL, {
      urls: [SCAN_URL],
      expiresAt: Date.now() - 1,
    });
    const postSpy = vi.spyOn(apiClient, 'post');

    renderWithProviders(<Popup />);

    await waitFor(() => expect(scanButton()).toBeEnabled());
    expect(screen.getByText('Ready to scan the current tab.')).toBeInTheDocument();
    expect(session.remove).toHaveBeenCalledWith('linksentry.pendingLinkScan');
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('shows an unsupported state and makes no request when the tab has no URL', async () => {
    stubActiveTab(undefined);
    const postSpy = vi.spyOn(apiClient, 'post');

    renderWithProviders(<Popup />);

    await waitFor(() => expect(scanButton()).toBeDisabled());
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('submits the active-tab URL without its credentials and renders the result', async () => {
    const query = stubActiveTab(SCAN_URL);
    const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue({ data: validScanResponse });
    const user = userEvent.setup();
    const { container, queryClient } = renderPopupWithQueryClient();

    await waitFor(() => expect(scanButton()).toBeEnabled());
    await user.click(scanButton());

    expect(query).toHaveBeenCalledTimes(2);
    expect(postSpy).toHaveBeenCalledTimes(1);
    expect(postSpy).toHaveBeenCalledWith(
      '/api/v1/scans',
      { url: SCAN_URL.replace('scan-user:scan-password@', '') },
      {
        headers: { 'Accept-Language': 'en' },
      },
    );
    expect(await screen.findByText('55')).toBeInTheDocument();
    expect(screen.getByText('High risk')).toBeInTheDocument();
    expect(container.querySelector('.popup-score-track > span')).toHaveStyle({ width: '55%' });
    expect(screen.getByText('Subdomain uses a sensitive-sounding word')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Recommended next steps' })).toBeInTheDocument();
    postSpy.mockClear();
    expect(queryClient.getMutationCache().getAll()).toHaveLength(0);
    for (const sentinel of RAW_URL_SENTINELS) {
      expect(document.body.innerHTML).not.toContain(sentinel);
    }
  });

  it('renders a BRAND_IMPERSONATION_APK finding as plain text without making it interactive', async () => {
    const query = stubActiveTab(SCAN_URL);
    const response = {
      ...validScanResponse,
      data: {
        ...validScanResponse.data,
        score: 20,
        riskLevel: 'MODERATE',
        findings: [
          {
            ruleId: 'BRAND_IMPERSONATION_APK',
            severity: 'MEDIUM',
            points: 20,
            title: 'Brand impersonation paired with an Android package',
            explanation:
              'This address combines a known brand name with a download of an Android application package. ' +
              "Use the organisation's official channel to verify before installing anything. " +
              'This signal does not confirm that the link is malicious.',
            evidence: 'Vietcombank official domain(s): vietcombank.com.vn; signal: Android package download',
          },
        ],
      },
    };
    vi.spyOn(apiClient, 'post').mockResolvedValue({ data: response });
    const user = userEvent.setup();

    renderPopupWithQueryClient();
    await waitFor(() => expect(scanButton()).toBeEnabled());
    await user.click(scanButton());

    expect(await screen.findByText('Brand impersonation paired with an Android package')).toBeInTheDocument();
    const evidence = screen.getByText(
      'Vietcombank official domain(s): vietcombank.com.vn; signal: Android package download',
    );
    expect(evidence.tagName).toBe('P');
    expect(evidence.closest('a')).toBeNull();
    expect(document.querySelector('iframe')).toBeNull();
    expect(query).toHaveBeenCalledTimes(2);
  });

  it('rechecks the active tab on click and skips the request if it became unsupported', async () => {
    const query = stubActiveTab(SCAN_URL);
    const postSpy = vi.spyOn(apiClient, 'post');
    const user = userEvent.setup();

    renderWithProviders(<Popup />);
    await waitFor(() => expect(scanButton()).toBeEnabled());
    query.mockResolvedValueOnce([{ url: 'file:///C:/secrets.txt' }]);

    await user.click(scanButton());

    await waitFor(() => expect(screen.getByText(/cannot be analyzed/i)).toBeInTheDocument());
    expect(query).toHaveBeenCalledTimes(2);
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('focuses the scan button when ready and after a scan settles', async () => {
    stubActiveTab(SCAN_URL);
    let resolveScan!: (value: { data: typeof validScanResponse }) => void;
    const pendingResponse = new Promise<{ data: typeof validScanResponse }>((resolve) => {
      resolveScan = resolve;
    });
    vi.spyOn(apiClient, 'post').mockReturnValue(pendingResponse as never);
    const user = userEvent.setup();

    renderWithProviders(<Popup />);
    await waitFor(() => expect(scanButton()).toHaveFocus());

    await user.click(scanButton());
    expect(scanButton()).toBeDisabled();
    scanButton().blur();
    resolveScan({ data: validScanResponse });

    await screen.findByText('55');
    await waitFor(() => expect(scanButton()).toHaveFocus());
  });

  it('never renders an anchor, iframe, or script for the result', async () => {
    stubActiveTab(SCAN_URL);
    vi.spyOn(apiClient, 'post').mockResolvedValue({ data: validScanResponse });
    const user = userEvent.setup();

    const { container } = renderWithProviders(<Popup />);
    await waitFor(() => expect(scanButton()).toBeEnabled());
    await user.click(scanButton());
    await screen.findByText('55');

    expect(container.querySelector('a')).toBeNull();
    expect(container.querySelector('iframe')).toBeNull();
    expect(container.querySelector('script')).toBeNull();
  });

  it('shows the backend message and never calls the API before the tab is classified', async () => {
    stubActiveTab(SCAN_URL);
    vi.spyOn(apiClient, 'post').mockRejectedValue(
      failure(400, {
        code: 'INVALID_URL',
        message: 'This is not a web link (http or https).',
        fieldErrors: { url: 'Enter a valid HTTP or HTTPS URL.' },
        traceId: 'trace-1',
      }),
    );
    const user = userEvent.setup();

    renderWithProviders(<Popup />);
    await waitFor(() => expect(scanButton()).toBeEnabled());
    await user.click(scanButton());

    expect(await screen.findByText('This is not a web link (http or https).')).toBeInTheDocument();
    expect(screen.queryByText(/trace-1/)).not.toBeInTheDocument();
  });

  it('shows scanner-specific rate-limit copy, then recovers on an explicit retry click', async () => {
    stubActiveTab(SCAN_URL);
    const postSpy = vi
      .spyOn(apiClient, 'post')
      .mockRejectedValueOnce(
        failure(429, {
          code: 'RATE_LIMITED',
          message: 'Too many requests. Please slow down and try again shortly.',
          traceId: 'trace-429',
        }),
      )
      .mockResolvedValueOnce({ data: validScanResponse });
    const user = userEvent.setup();

    renderWithProviders(<Popup />);
    await waitFor(() => expect(scanButton()).toBeEnabled());
    await user.click(scanButton());

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Too many scan requests. Wait a moment before trying again.');
    // No countdown, no seconds, no quota: the backend publishes none of it, and
    // nothing here may invent one.
    expect(alert).not.toHaveTextContent(/\d+\s*(second|minute|s\b)/i);

    await waitFor(() => expect(scanButton()).toBeEnabled());
    await user.click(scanButton());

    expect(await screen.findByText('55')).toBeInTheDocument();
    expect(postSpy).toHaveBeenCalledTimes(2);
  });

  it('sanitizes a failed scan instead of retaining the error or the raw request', async () => {
    stubActiveTab(SCAN_URL);
    const postSpy = vi.spyOn(apiClient, 'post').mockRejectedValueOnce(
      Object.assign(
        failure(500, {
          code: 'INTERNAL_ERROR',
          message: 'The request could not be completed. Please try again later.',
          traceId: 'trace-2',
        }),
        { request: { url: SCAN_URL } },
      ),
    );
    const user = userEvent.setup();
    const { queryClient } = renderPopupWithQueryClient();

    await waitFor(() => expect(scanButton()).toBeEnabled());
    await user.click(scanButton());

    expect(
      await screen.findByText('The request could not be completed. Please try again later.'),
    ).toBeInTheDocument();
    expect(screen.queryByText(/trace-2/)).not.toBeInTheDocument();
    for (const sentinel of RAW_URL_SENTINELS) {
      expect(document.body.innerHTML).not.toContain(sentinel);
    }
    expect(queryClient.getMutationCache().getAll()).toHaveLength(0);
    postSpy.mockReset();
  });

  it('shows a network-failure message when the request never reaches the server', async () => {
    stubActiveTab(SCAN_URL);
    vi.spyOn(apiClient, 'post').mockRejectedValue(new HttpError());
    const user = userEvent.setup();

    renderWithProviders(<Popup />);
    await waitFor(() => expect(scanButton()).toBeEnabled());
    await user.click(scanButton());

    expect(await screen.findByRole('alert')).toHaveTextContent(/could not reach the linksentry server/i);
  });

  it('explains a failure in Vietnamese too', async () => {
    stubActiveTab(SCAN_URL);
    vi.spyOn(apiClient, 'post').mockRejectedValue(new HttpError());
    const user = userEvent.setup();

    renderWithProviders(<Popup />);
    await user.click(screen.getByRole('button', { name: 'VI' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Kiểm tra tab này' })).toBeEnabled());
    await user.click(screen.getByRole('button', { name: 'Kiểm tra tab này' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Không kết nối được máy chủ LinkSentry.');
  });

  it('never logs the raw tab URL or its sensitive parts to the console, success or failure', async () => {
    stubActiveTab(SCAN_URL);
    const logSpy = vi.spyOn(console, 'log');
    const infoSpy = vi.spyOn(console, 'info');
    const warnSpy = vi.spyOn(console, 'warn');
    const errorSpy = vi.spyOn(console, 'error');
    const postSpy = vi.spyOn(apiClient, 'post').mockRejectedValueOnce(
      Object.assign(
        failure(500, {
          code: 'INTERNAL_ERROR',
          message: 'The request could not be completed. Please try again later.',
        }),
        { request: { url: SCAN_URL } },
      ),
    );
    const user = userEvent.setup();

    renderWithProviders(<Popup />);
    await waitFor(() => expect(scanButton()).toBeEnabled());
    await user.click(scanButton());
    await screen.findByRole('alert');

    for (const spy of [logSpy, infoSpy, warnSpy, errorSpy]) {
      for (const call of spy.mock.calls) {
        const rendered = call.map((arg) => String(arg)).join(' ');
        for (const sentinel of RAW_URL_SENTINELS) {
          expect(rendered).not.toContain(sentinel);
        }
      }
    }
    postSpy.mockReset();
  });

  it('never places the raw tab URL or its sensitive parts anywhere in the DOM, success or failure', async () => {
    stubActiveTab(SCAN_URL);
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({ data: validScanResponse });
    const user = userEvent.setup();

    renderWithProviders(<Popup />);
    await waitFor(() => expect(scanButton()).toBeEnabled());
    await user.click(scanButton());
    await screen.findByText('55');

    for (const sentinel of RAW_URL_SENTINELS) {
      expect(document.body.innerHTML).not.toContain(sentinel);
    }
  });

  it("offers the AI advisory entry point for a licensed device's result (a non-null scanId)", async () => {
    stubActiveTab(SCAN_URL);
    vi.spyOn(apiClient, 'post').mockResolvedValue({ data: validScanResponse });
    const user = userEvent.setup();

    renderWithProviders(<Popup />);
    await waitFor(() => expect(scanButton()).toBeEnabled());
    await user.click(scanButton());
    await screen.findByText('55');

    expect(screen.getByRole('button', { name: 'Explain this result' })).toBeInTheDocument();
  });

  it('shows only the core scan flow for a trial result, with no AI advisory entry point', async () => {
    stubActiveTab(SCAN_URL);
    vi.spyOn(apiClient, 'post').mockResolvedValue({ data: validTrialScanResponse });
    const user = userEvent.setup();

    renderWithProviders(<Popup />);
    await waitFor(() => expect(scanButton()).toBeEnabled());
    await user.click(scanButton());
    await screen.findByText('55');

    expect(screen.getByRole('heading', { name: 'Recommended next steps' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Explain this result' })).not.toBeInTheDocument();
  });

  it('switches the popup to Vietnamese and back via the language toggle, and persists the choice', async () => {
    stubActiveTab(SCAN_URL);
    const user = userEvent.setup();

    const { unmount } = renderWithProviders(<Popup />);
    await waitFor(() => expect(scanButton()).toBeEnabled());
    expect(screen.getByText('Ready to scan the current tab.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'VI' }));

    expect(screen.getByText('Sẵn sàng kiểm tra tab này.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Kiểm tra tab này' })).toBeInTheDocument();
    expect(localStorage.getItem('linksentry.locale')).toBe('vi');

    unmount();
    stubActiveTab(SCAN_URL);
    renderWithProviders(<Popup />);

    expect(await screen.findByText('Sẵn sàng kiểm tra tab này.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'EN' }));
    expect(screen.getByText('Ready to scan the current tab.')).toBeInTheDocument();
    expect(localStorage.getItem('linksentry.locale')).toBe('en');
  });
});
