import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { InstallCard } from '@/pwa/InstallCard';
import { watchInstallPrompt } from '@/pwa/installPrompt';
import { renderWithProviders } from '@/test/renderWithProviders';

function offerInstall() {
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
    prompt: vi.fn(() => Promise.resolve()),
  });
  act(() => {
    window.dispatchEvent(event);
  });
  return event;
}

const installButton = () => screen.queryByRole('button', { name: 'Install LinkSentry' });

describe('InstallCard', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('leaves the browser alone where installing adds nothing to the share menu', () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Windows NT 10.0)');
    watchInstallPrompt();
    renderWithProviders(<InstallCard />);

    expect(offerInstall().defaultPrevented).toBe(false);
    expect(installButton()).not.toBeInTheDocument();
  });

  it('shows only once the browser offers it on Android, and opens its dialog once', async () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Linux; Android 16)');
    watchInstallPrompt();
    renderWithProviders(<InstallCard />);
    expect(installButton()).not.toBeInTheDocument();

    const event = offerInstall();
    expect(event.defaultPrevented).toBe(true);
    await userEvent.click(installButton()!);

    expect(event.prompt).toHaveBeenCalledOnce();
    expect(installButton()).not.toBeInTheDocument();
  });

  it('tells how to add it in Safari on an iPhone, but not inside another app', () => {
    const userAgent = vi.spyOn(navigator, 'userAgent', 'get');
    const phone =
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)';
    userAgent.mockReturnValue(`${phone} Mobile/15E148 Zalo iOS`);
    const { unmount } = renderWithProviders(<InstallCard />);
    expect(screen.queryByText(/Add to Home Screen/)).not.toBeInTheDocument();
    unmount();

    userAgent.mockReturnValue(`${phone} Version/26.1 Mobile/15E148 Safari/604.1`);
    renderWithProviders(<InstallCard />);
    expect(screen.getByText(/Add to Home Screen/)).toBeVisible();
  });

  it('goes away when the app is installed from the browser menu', () => {
    renderWithProviders(<InstallCard />);
    offerInstall();
    expect(installButton()).toBeInTheDocument();

    act(() => {
      window.dispatchEvent(new Event('appinstalled'));
    });
    expect(installButton()).not.toBeInTheDocument();
  });
});
