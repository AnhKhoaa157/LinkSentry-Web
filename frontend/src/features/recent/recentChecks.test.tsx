import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { RecentChecks } from '@/features/recent/RecentChecks';
import { rememberChecks } from '@/features/recent/recentChecks';
import type { ScanData } from '@/features/scanner/schemas/scanResponse';
import { renderWithProviders } from '@/test/renderWithProviders';

function check(domain: string, score = 70): ScanData {
  return {
    scanId: null,
    input: `https://login.${domain}/private?token=raw-secret`,
    normalized: {
      scheme: 'https',
      host: `login.${domain}`,
      asciiHost: `login.${domain}`,
      registrableDomain: domain,
      port: null,
      path: '/private',
      queryPresent: true,
      fragmentPresent: false,
    },
    score,
    riskLevel: 'HIGH',
    findings: [],
    analyzedAt: '2026-12-23T00:00:00Z',
  };
}

describe('RecentChecks', () => {
  beforeEach(() => localStorage.removeItem('linksentry.recent'));

  it('shows nothing before the first check, or when what is stored cannot be read', () => {
    localStorage.setItem('linksentry.recent', '{"not":"a list"}');
    renderWithProviders(<RecentChecks />);
    expect(screen.queryByText(/checked on this device/i)).not.toBeInTheDocument();
  });

  it('keeps the latest ten domains, each once, and never the link', () => {
    renderWithProviders(<RecentChecks />);
    act(() => rememberChecks(Array.from({ length: 10 }, (_, index) => check(`site-${index}.invalid`))));
    act(() => rememberChecks([check('new.invalid'), check('site-3.invalid', 5)]));

    expect(screen.getByText('Checked on this device (10)')).toBeInTheDocument();
    const rows = screen.getAllByRole('listitem', { hidden: true }).map((row) => row.textContent);
    expect(rows[0]).toContain('new.invalid');
    expect(rows[1]).toContain('5/100');
    expect(rows.filter((row) => row.includes('site-3.invalid'))).toHaveLength(1);
    expect(localStorage.getItem('linksentry.recent')).not.toMatch(/private|secret/);
  });

  it('keeps the worse of two links to one site, under its full name', () => {
    renderWithProviders(<RecentChecks />);
    act(() => rememberChecks([check('google.com', 10), check('google.com', 60), check('google.com', 30)]));

    const rows = screen.getAllByRole('listitem', { hidden: true }).map((row) => row.textContent);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatch(/login\.google\.com.*60\/100/);
  });

  it('leaves out what the history of a license holds', () => {
    rememberChecks([{ ...check('example.invalid'), scanId: '2ce16fb9-d52d-4310-8d45-a4e48f31889e' }]);
    expect(localStorage.getItem('linksentry.recent')).toBeNull();
  });

  it('forgets everything on request', async () => {
    rememberChecks([check('example.invalid')]);
    const user = userEvent.setup();
    renderWithProviders(<RecentChecks />);

    await user.click(screen.getByRole('button', { name: 'Clear the list', hidden: true }));

    expect(screen.queryByText('example.invalid')).not.toBeInTheDocument();
    expect(localStorage.getItem('linksentry.recent')).toBeNull();
  });
});
