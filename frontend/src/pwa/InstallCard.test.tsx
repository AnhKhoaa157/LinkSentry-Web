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
