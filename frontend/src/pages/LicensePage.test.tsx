import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { LicensePage } from '@/pages/LicensePage';
import { renderWithProviders } from '@/test/renderWithProviders';

describe('LicensePage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('explains the device-license model and shows the installation status card', async () => {
    renderWithProviders(<LicensePage />);

    expect(screen.getByRole('heading', { name: 'License and activation', level: 1 })).toBeInTheDocument();
    expect(screen.getByText(/no end-user accounts or passwords/i)).toBeInTheDocument();
    // The default bootstrap mock (test/setup.ts) returns this activation code.
    expect(await screen.findByText('TEST-CODE')).toBeInTheDocument();
  });

  it('compares the license types and marks the one in use', async () => {
    renderWithProviders(<LicensePage />);

    expect(await screen.findByRole('region', { name: 'Free' })).toHaveTextContent('Scans per 24 hours5');
    await waitFor(() => expect(screen.getByRole('region', { name: 'Free' })).toHaveTextContent('Yours'));
    expect(screen.getByRole('region', { name: 'Team' })).toHaveTextContent('Unlimited');
  });

  it('links back to the scanner', () => {
    renderWithProviders(<LicensePage />);

    expect(screen.getByRole('link', { name: /back to scanner/i })).toHaveAttribute('href', '/');
  });
});
