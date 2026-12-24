import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ScanResult } from '@/features/scanner/components/ScanResult';
import type { ScanData } from '@/features/scanner/schemas/scanResponse';
import { renderWithProviders } from '@/test/renderWithProviders';

const baseData: ScanData = {
  scanId: '2ce16fb9-d52d-4310-8d45-a4e48f31889e',
  input: 'https://login.example.com.security-check.invalid/account',
  normalized: {
    scheme: 'https',
    host: 'login.example.com.security-check.invalid',
    asciiHost: 'login.example.com.security-check.invalid',
    registrableDomain: 'security-check.invalid',
    port: null,
    path: '/account',
    queryPresent: false,
    fragmentPresent: false,
  },
  score: 70,
  riskLevel: 'CRITICAL',
  findings: [
    {
      ruleId: 'SUSPICIOUS_KEYWORDS',
      severity: 'MEDIUM',
      points: 20,
      title: 'Subdomain uses a sensitive-sounding word',
      explanation: 'A subdomain contains a word commonly used in credential phishing.',
      evidence: null,
    },
    {
      ruleId: 'EXCESSIVE_SUBDOMAINS',
      severity: 'MEDIUM',
      points: 20,
      title: 'Unusually deep subdomain structure',
      explanation: 'The hostname contains more subdomain levels than expected.',
      evidence: null,
    },
  ],
  analyzedAt: '2026-08-16T12:00:00Z',
};

const brandImpersonationApkFinding: ScanData['findings'][number] = {
  ruleId: 'BRAND_IMPERSONATION_APK',
  severity: 'MEDIUM',
  points: 20,
  title: 'Brand impersonation paired with an Android package',
  explanation:
    'This address combines a known brand name with a download of an Android application package. ' +
    "Use the organisation's official channel to verify before installing anything. " +
    'This signal does not confirm that the link is malicious.',
  evidence: 'Vietcombank official domain(s): vietcombank.com.vn; signal: Android package download',
};

describe('ScanResult', () => {
  it('fills a report of a wrong result in with the score and the rules, never the link', () => {
    renderWithProviders(<ScanResult data={baseData} />);

    const address = new URL(
      screen.getByRole<HTMLAnchorElement>('link', { name: 'Is this result wrong?' }).href,
    );
    expect(address.searchParams.get('result')).toBe('70/100: SUSPICIOUS_KEYWORDS, EXCESSIVE_SUBDOMAINS');
    expect(address.href).not.toContain('security-check');
  });

  it('renders the score, domain boundary, risk label, and every finding', () => {
    renderWithProviders(<ScanResult data={baseData} />);

    expect(screen.getByText('70')).toBeInTheDocument();
    expect(screen.getByText('/100')).toBeInTheDocument();
    expect(screen.getByText('Critical risk')).toBeInTheDocument();
    expect(screen.getByText('login.example.com.')).toBeInTheDocument();
    expect(screen.getAllByText('security-check.invalid')).toHaveLength(2);
    expect(screen.queryByText('This name reads as:')).not.toBeInTheDocument();
    expect(screen.getByText('Subdomain uses a sensitive-sounding word')).toBeInTheDocument();
    expect(screen.getByText('Unusually deep subdomain structure')).toBeInTheDocument();
  });

  it('marks the unusual letters of a host, and keeps its registered domain', () => {
    const { container } = renderWithProviders(
      <ScanResult
        data={{
          ...baseData,
          normalized: {
            ...baseData.normalized,
            // Both have a Cyrillic "а".
            host: 'login.binаnce.com',
            asciiHost: 'login.xn--binnce-5nf.com',
            registrableDomain: 'xn--binnce-5nf.com',
          },
        }}
      />,
    );

    expect(screen.getAllByText('xn--binnce-5nf.com')).toHaveLength(2);
    expect(screen.getByText('This name reads as:').nextElementSibling).toHaveTextContent('login.binаnce.com');
    expect([...container.querySelectorAll('mark')].map((mark) => mark.textContent)).toEqual(['а']);
    expect(screen.queryByText(/no registered domain could be determined/i)).not.toBeInTheDocument();
  });

  it('renders the APK finding as inert backend-owned text', () => {
    const { container } = renderWithProviders(
      <ScanResult
        data={{
          ...baseData,
          score: 20,
          riskLevel: 'MODERATE',
          findings: [brandImpersonationApkFinding],
        }}
      />,
    );

    expect(screen.getByText('Brand impersonation paired with an Android package')).toBeInTheDocument();
    const evidence = screen.getByText(brandImpersonationApkFinding.evidence!);
    expect(evidence.tagName).toBe('P');
    expect(evidence.closest('a')).toBeNull();
    expect(container.querySelector('iframe')).toBeNull();
  });

  it('renders an explicit caveat when no signals were detected', () => {
    renderWithProviders(<ScanResult data={{ ...baseData, score: 0, riskLevel: 'LOW', findings: [] }} />);

    expect(screen.getByText('Low risk')).toBeInTheDocument();
    expect(screen.getByText(/The current rules found no sign/i)).toBeInTheDocument();
    expect(screen.getByText(/does not mean the link is safe/i)).toBeInTheDocument();
  });

  it('says that a low score is about the link alone when the message around it stands out', () => {
    const low: ScanData = { ...baseData, score: 0, riskLevel: 'LOW', findings: [] };
    const { rerender } = renderWithProviders(
      <ScanResult data={low} signs={<p>It asks for an OTP.</p>} hasSigns />,
    );

    expect(screen.getByText('Low score, but look closely')).toBeInTheDocument();
    expect(screen.getByText(/Do not let this low score settle it/)).toBeInTheDocument();
    expect(screen.queryByText(/No clear sign was found/)).not.toBeInTheDocument();

    // The panel may hold only an ordinary phone number, which says nothing against the message.
    rerender(<ScanResult data={low} signs={<p>0912 345 678</p>} />);
    expect(screen.queryByText('Low score, but look closely')).not.toBeInTheDocument();
    expect(screen.getByText(/No clear sign was found/)).toBeInTheDocument();
  });

  it('renders HTML-shaped submitted content as inert plain text, never markup, a link, or an iframe', () => {
    // Backend redaction should already strip anything hostile, but the frontend
    // must never trust that: rendering this verbatim must not produce a live
    // element. If ScanResult ever used dangerouslySetInnerHTML or wrapped input
    // in an <a>/<iframe>, this is what would catch it.
    const hostileInput = '<img src=x onerror=alert(1)>https://example.com/<script>alert(2)</script>';
    const { container } = renderWithProviders(<ScanResult data={{ ...baseData, input: hostileInput }} />);

    const rendered = screen.getByText(hostileInput);
    expect(rendered.tagName).toBe('P');
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('iframe')).toBeNull();
    // A result links to this site's help page and to the report form, never to the target.
    const links = [...container.querySelectorAll('a')].map(
      (link) => link.getAttribute('href')?.split('?')[0],
    );
    expect(links).toEqual(['/help', 'https://github.com/AnhKhoaa157/LinkSentry-Web/issues/new']);

    // The next-steps card must keep using buttons — never an anchor that could carry the target.
    const copyButton = screen.getByRole('button', { name: 'Copy safe summary' });
    expect(copyButton.tagName).toBe('BUTTON');
    expect(copyButton).not.toHaveAttribute('href');
  });

  it('shows the signs that weigh most, and folds the rest away', () => {
    const findings = [5, 10, 40, 20, 15].map((points) => ({
      ...brandImpersonationApkFinding,
      ruleId: `RULE_${points}`,
      title: `Sign of ${points}`,
      points,
    }));
    renderWithProviders(<ScanResult data={{ ...baseData, findings }} />);

    const folded = (points: number) => screen.getByText(`Sign of ${points}`).closest('details');
    expect([40, 20, 15].map(folded)).toEqual([null, null, null]);
    expect(folded(10)).not.toHaveAttribute('open');
    expect(folded(5)).toBe(folded(10));
    expect(screen.getByText('See 2 more sign(s)')).toBeVisible();
  });

  it('places the recommended next steps before the findings', () => {
    renderWithProviders(<ScanResult data={baseData} />);

    const headings = screen.getAllByRole('heading').map((heading) => heading.textContent);

    expect(headings).toContain('Findings');
    expect(headings).toContain('Recommended next steps');
    expect(headings.indexOf('Recommended next steps')).toBeLessThan(headings.indexOf('Findings'));
  });

  it('copies a summary that omits the submitted link, its path, and the scan ID', async () => {
    const writeText = vi.fn((_text: string) => Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
      writable: true,
    });

    renderWithProviders(<ScanResult data={baseData} />);
    fireEvent.click(screen.getByRole('button', { name: 'Copy safe summary' }));

    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    const copied = writeText.mock.calls[0]![0];

    expect(copied).not.toContain(baseData.input);
    expect(copied).not.toContain(baseData.scanId);
    expect(copied).not.toContain(baseData.normalized.path);
    expect(copied).not.toContain(baseData.normalized.host);
    expect(copied).not.toMatch(/https?:\/\//);

    // ...while still carrying everything the summary is for.
    expect(copied).toContain('Risk level: Critical (score 70/100)');
    expect(copied).toContain('Registered domain: security-check.invalid');
    expect(copied).toContain('- Subdomain uses a sensitive-sounding word');
    expect(copied).toContain('- Unusually deep subdomain structure');
    expect(copied).toContain('Do not open, sign in to, download from, or forward this link.');
  });
});
