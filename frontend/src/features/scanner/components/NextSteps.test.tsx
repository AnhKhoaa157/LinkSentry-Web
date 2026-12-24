import type { ComponentProps } from 'react';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { NextSteps } from '@/features/scanner/components/NextSteps';
import { drawResultImage, opensShareSheet, sendResultImage } from '@/features/scanner/resultImage';
import type { Finding, RiskLevel } from '@/features/scanner/schemas/scanResponse';
import { renderWithProviders } from '@/test/renderWithProviders';

// jsdom has no canvas and no share sheet; both are covered in resultImage.test.ts.
vi.mock('@/features/scanner/resultImage', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/features/scanner/resultImage')>()),
  drawResultImage: vi.fn(),
  opensShareSheet: vi.fn(),
  sendResultImage: vi.fn(),
}));

const findings: readonly Finding[] = [
  {
    ruleId: 'SUSPICIOUS_KEYWORDS',
    severity: 'MEDIUM',
    points: 20,
    title: 'Subdomain uses a sensitive-sounding word',
    explanation: 'A subdomain contains a word commonly used in credential phishing.',
    evidence: null,
  },
  {
    ruleId: 'MISSING_HTTPS',
    severity: 'LOW',
    points: 5,
    title: 'Connection is not encrypted',
    explanation: 'This link uses HTTP instead of HTTPS.',
    evidence: null,
  },
];

const baseProps = {
  riskLevel: 'HIGH' as RiskLevel,
  score: 45,
  registrableDomain: 'security-check.invalid' as string | null,
  findings,
  analyzedAt: '2026-08-16T12:00:00Z',
};

/**
 * jsdom ships no Clipboard API, so every test installs its own. `configurable`
 * lets the next test replace it; nothing here leaks into the real navigator.
 */
function mockClipboard(writeText: (text: string) => Promise<void>) {
  const spy = vi.fn(writeText);
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: spy },
    configurable: true,
    writable: true,
  });
  return spy;
}

/** Renders, presses the copy button, and returns exactly what reached the clipboard. */
async function copiedTextFor(props: Partial<ComponentProps<typeof NextSteps>> = {}): Promise<string> {
  const writeText = mockClipboard(() => Promise.resolve());
  renderWithProviders(<NextSteps {...baseProps} {...props} />);

  fireEvent.click(screen.getByRole('button', { name: 'Copy safe summary' }));
  await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));

  return writeText.mock.calls[0]![0];
}

describe('NextSteps guidance', () => {
  const cases: ReadonlyArray<readonly [RiskLevel, RegExp]> = [
    ['LOW', /No clear sign was found\. Still look at who sent the link/],
    ['MODERATE', /Look closely at the registered domain\./],
    ['HIGH', /Do not open this link, and do not enter a password or an OTP\./],
    ['CRITICAL', /Do not open, sign in to, download from, or forward this link\./],
  ];

  it.each(cases)('renders the %s recommendation', (riskLevel, expected) => {
    renderWithProviders(<NextSteps {...baseProps} riskLevel={riskLevel} />);

    expect(screen.getByRole('heading', { name: 'Recommended next steps' })).toBeInTheDocument();
    expect(screen.getByText(expected)).toBeInTheDocument();
  });

  it('does not say in a copied summary that nothing was found, when the message stood out', async () => {
    const summary = await copiedTextFor({ riskLevel: 'LOW', score: 0, findings: [], hasSigns: true });

    expect(summary).toContain('Do not let this low score settle it.');
    expect(summary).not.toContain('No clear sign was found.');
  });

  it('never tells the user a LOW result is safe', () => {
    const { container } = renderWithProviders(
      <NextSteps {...baseProps} riskLevel="LOW" score={0} findings={[]} />,
    );

    expect(screen.getByText(/No clear sign was found/)).toBeInTheDocument();

    // "Copy safe summary" is a control label, not a verdict. What must never
    // appear is an affirmative claim about the destination.
    expect(container.textContent).not.toMatch(/\b(is|are|looks?|seems?|appears?)\s+safe\b/i);
    expect(container.textContent).not.toMatch(/\bno risk\b/i);
  });

  it('exposes the guidance as a labelled region so it is reachable as a landmark', () => {
    renderWithProviders(<NextSteps {...baseProps} />);

    expect(screen.getByRole('region', { name: 'Recommended next steps' })).toBeInTheDocument();
  });
});

describe('NextSteps safe summary', () => {
  it('copies only allow-listed values, in the server-provided finding order', async () => {
    expect(await copiedTextFor()).toBe(
      [
        'LinkSentry link analysis',
        'Risk level: High (score 45/100)',
        'Registered domain: security-check.invalid',
        'Findings:',
        '- Subdomain uses a sensitive-sounding word',
        '- Connection is not encrypted',
        'Recommended action: Do not open this link, and do not enter a password or an OTP. Ask the organization through its official app, website or phone number.',
        'Note: LinkSentry only reads the text of a link. It cannot prove that a link is safe.',
      ].join('\n'),
    );
  });

  it('preserves finding order when the server order changes', async () => {
    const copied = await copiedTextFor({ findings: [...findings].reverse() });
    const titles = copied
      .split('\n')
      .filter((line) => line.startsWith('- '))
      .map((line) => line.slice(2));

    expect(titles).toEqual(['Connection is not encrypted', 'Subdomain uses a sensitive-sounding word']);
  });

  it('never substitutes the host when no registrable domain was resolved', async () => {
    const copied = await copiedTextFor({ registrableDomain: null });

    expect(copied).toContain('Registered domain: not determined');
    expect(copied).not.toContain('security-check.invalid');
  });

  it('states an empty finding list without ever claiming the link is safe', async () => {
    const copied = await copiedTextFor({ riskLevel: 'LOW', score: 0, findings: [] });

    expect(copied).toContain('Findings: none detected');
    expect(copied).toContain('Risk level: Low (score 0/100)');

    // The word "safe" is permitted in exactly one place: the negated caveat that
    // docs/SECURITY_BOUNDARY.md §4 requires. Remove that sentence and no claim
    // about safety may remain anywhere in the copied text.
    const caveat = 'Note: LinkSentry only reads the text of a link. It cannot prove that a link is safe.';
    expect(copied).toContain(caveat);
    expect(copied.replace(caveat, '')).not.toMatch(/safe/i);
  });

  it.each([
    ['LOW', 'Recommended action: No clear sign was found.'],
    ['MODERATE', 'Recommended action: Look closely at the registered domain.'],
    ['HIGH', 'Recommended action: Do not open this link, and do not enter a password or an OTP.'],
    ['CRITICAL', 'Recommended action: Do not open, sign in to, download from, or forward this link.'],
  ] as ReadonlyArray<readonly [RiskLevel, string]>)(
    'copies the %s action that matches the rendered guidance',
    async (riskLevel, expected) => {
      expect(await copiedTextFor({ riskLevel })).toContain(expected);
    },
  );

  it('copies nothing that could identify or reach the submitted target', async () => {
    const copied = await copiedTextFor();

    // Sentinels for every value the boundary forbids leaving the browser.
    const forbidden = [
      'https://login.example.com.security-check.invalid/account', // data.input
      'login.example.com.security-check.invalid', // host
      '/account', // path
      ':8443', // port
      'token=secret123', // query
      'secret123',
      'fragsentinel456', // fragment
      'user:password@', // credentials
      '2ce16fb9-d52d-4310-8d45-a4e48f31889e', // scanId
      '/scans/', // permalink shape
      'trace-id-abc', // trace ID
    ];
    for (const sentinel of forbidden) {
      expect(copied).not.toContain(sentinel);
    }

    expect(copied).not.toMatch(/https?:\/\//);
  });
});

describe('NextSteps copy status', () => {
  it('confirms a successful copy accessibly', async () => {
    mockClipboard(() => Promise.resolve());
    renderWithProviders(<NextSteps {...baseProps} />);

    // Idle: the live region exists but announces nothing.
    expect(screen.getByRole('status')).toHaveTextContent('');

    fireEvent.click(screen.getByRole('button', { name: 'Copy safe summary' }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Summary copied.');
    });
  });

  it('reports a calm failure and keeps the result when the Clipboard API rejects', async () => {
    const writeText = mockClipboard(() => Promise.reject(new Error('NotAllowedError: denied')));
    renderWithProviders(<NextSteps {...baseProps} />);

    fireEvent.click(screen.getByRole('button', { name: 'Copy safe summary' }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(
        'Could not copy the summary. Your browser blocked clipboard access.',
      );
    });

    // The guidance survives the failure, and the raw rejection text is not shown.
    expect(
      screen.getByText(/Do not open this link, and do not enter a password or an OTP/),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy safe summary' })).toBeEnabled();
    expect(document.body.textContent).not.toContain('NotAllowedError');
    expect(writeText).toHaveBeenCalledTimes(1);
  });

  it('reports failure rather than throwing when the Clipboard API is absent', async () => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
    renderWithProviders(<NextSteps {...baseProps} />);

    fireEvent.click(screen.getByRole('button', { name: 'Copy safe summary' }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/Could not copy the summary/);
    });
  });

  it('does not retry after a failure', async () => {
    const writeText = mockClipboard(() => Promise.reject(new Error('denied')));
    renderWithProviders(<NextSteps {...baseProps} />);

    fireEvent.click(screen.getByRole('button', { name: 'Copy safe summary' }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/Could not copy/));

    // One click, one attempt — no timer-driven second write.
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(writeText).toHaveBeenCalledTimes(1);
  });
});

describe('NextSteps image', () => {
  it('draws only allow-listed values, with the domain unlinked and the main reason first', async () => {
    vi.mocked(drawResultImage).mockResolvedValue(new Blob());
    vi.mocked(sendResultImage).mockResolvedValue('saved');
    renderWithProviders(<NextSteps {...baseProps} findings={[...findings].reverse()} />);

    fireEvent.click(screen.getByRole('button', { name: 'Save as an image' }));

    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('Image saved to your downloads.'),
    );
    expect(drawResultImage).toHaveBeenCalledExactlyOnceWith({
      riskLevel: 'HIGH',
      score: 45,
      date: 'Aug 16, 2026',
      domainLabel: 'The registered domain of this link',
      domain: 'security-check[.]invalid',
      levelLabel: 'High risk',
      reasonsLabel: 'Main reasons',
      reasons: ['Subdomain uses a sensitive-sounding word', 'Connection is not encrypted'],
      moreReasons: null,
      action: expect.stringMatching(/^Do not open this link/) as string,
      note: expect.stringMatching(/does not conclude that the link is safe or a scam/) as string,
      site: `Check a link yourself: ${window.location.host}`,
    });
  });

  it('offers no picture of a LOW result, which could be passed around as proof of safety', () => {
    renderWithProviders(<NextSteps {...baseProps} riskLevel="LOW" />);

    expect(screen.queryByRole('button', { name: /image/i })).not.toBeInTheDocument();
  });

  it('says nothing after the share sheet, which has its own message', async () => {
    vi.mocked(opensShareSheet).mockReturnValue(true);
    vi.mocked(drawResultImage).mockResolvedValue(new Blob());
    vi.mocked(sendResultImage).mockResolvedValue('cancelled');
    renderWithProviders(<NextSteps {...baseProps} />);

    fireEvent.click(screen.getByRole('button', { name: 'Share as an image' }));

    await waitFor(() => expect(sendResultImage).toHaveBeenCalled());
    expect(screen.getByRole('status')).toHaveTextContent('');
  });

  it('points to the summary when the picture cannot be created', async () => {
    vi.mocked(opensShareSheet).mockReturnValue(false);
    vi.mocked(drawResultImage).mockRejectedValue(new Error('no canvas'));
    renderWithProviders(<NextSteps {...baseProps} />);

    fireEvent.click(screen.getByRole('button', { name: 'Save as an image' }));

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/Could not create the image/));
  });
});
