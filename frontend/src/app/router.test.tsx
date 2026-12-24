import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { AppRoutes } from '@/app/router';
import { renderWithProviders } from '@/test/renderWithProviders';

// The shell renders the health widget, which would otherwise fire a real request.
vi.mock('@/features/health/api/useHealth', () => ({
  useHealth: () => ({
    data: { status: 'UP', service: 'linksentry-api' },
    isPending: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: vi.fn(),
  }),
}));

describe('application shell', () => {
  it('renders the home page inside the shell', () => {
    renderWithProviders(<AppRoutes />, { route: '/' });

    expect(screen.getByRole('heading', { name: /pause before the click/i, level: 1 })).toBeInTheDocument();
  });

  it('exposes accessible landmarks and a skip link', () => {
    renderWithProviders(<AppRoutes />, { route: '/' });

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /skip to main content/i })).toHaveAttribute(
      'href',
      '#main-content',
    );
  });

  it('leads to every page from the header or the footer', () => {
    renderWithProviders(<AppRoutes />, { route: '/' });

    const nav = screen.getByRole('navigation', { name: /main/i });

    expect(nav).toBeInTheDocument();
    for (const [name, path] of [
      ['Scanner', '/'],
      ['Help', '/help'],
      ['Real sites', '/official'],
      ['Scams', '/scams'],
      ['Quiz', '/quiz'],
      ['Methodology', '/methodology'],
    ] as const) {
      expect(within(nav).getByRole('link', { name })).toHaveAttribute('href', path);
    }
    // Phones hide the last pages of the navigation, so the footer has them too.
    const footer = screen.getByRole('navigation', { name: 'More pages' });
    for (const [name, path] of [
      ['Before you pay', '/pay'],
      ['Be ready', '/prepare'],
      ['Methodology', '/methodology'],
      ['License', '/license'],
      ['Admin', '/admin'],
    ] as const) {
      expect(within(footer).getByRole('link', { name })).toHaveAttribute('href', path);
    }
  });

  it('renders the methodology page on its route', async () => {
    renderWithProviders(<AppRoutes />, { route: '/methodology' });

    expect(await screen.findByRole('heading', { name: /methodology/i, level: 1 })).toBeInTheDocument();
  });

  it('renders the private history page inside the public shell', async () => {
    renderWithProviders(<AppRoutes />, { route: '/history' });

    expect(await screen.findByRole('heading', { name: /scan history/i, level: 1 })).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { name: /history access|required to view history/i }),
    ).toBeInTheDocument();
  });

  it('renders the not-found page for an unknown route', () => {
    renderWithProviders(<AppRoutes />, { route: '/this-route-does-not-exist' });

    expect(screen.getByRole('heading', { name: /page not found/i, level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to home/i })).toHaveAttribute('href', '/');
  });

  it('says what to do after a click, one list for each situation', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AppRoutes />, { route: '/' });

    await user.click(screen.getByRole('link', { name: /already clicked/i }));

    expect(
      await screen.findByRole('heading', { name: 'I clicked. What now?', level: 1 }),
    ).toBeInTheDocument();
    const paid = screen.getByRole('region', { name: 'I sent money' });
    expect(within(paid).getAllByRole('listitem')[1]).toHaveTextContent(/call your bank now/i);
    expect(screen.getByRole('link', { name: 'I sent money' })).toHaveAttribute('href', '#paid');
  });

  it('opens the quiz from the home page, at the top', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AppRoutes />, { route: '/' });
    expect(window.scrollTo).not.toHaveBeenCalled();

    await user.click(screen.getByRole('link', { name: /real link or fake/i }));

    expect(
      await screen.findByRole('heading', { name: 'Real link or fake link?', level: 1 }),
    ).toBeInTheDocument();
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('names the browser tab after the page', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AppRoutes />, { route: '/' });
    expect(document.title).toBe('LinkSentry: what looks wrong with this link?');

    await user.click(screen.getByRole('link', { name: /real link or fake/i }));

    expect(document.title).toBe('Real link or fake link? · LinkSentry');
  });
});
