import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ShareStory } from '@/features/scams/ShareStory';
import { LocaleProvider } from '@/lib/i18n/LocaleProvider';

function setUp(share?: (data: ShareData) => Promise<void>) {
  const user = userEvent.setup();
  if (share !== undefined) {
    Object.defineProperty(navigator, 'share', { value: share, configurable: true });
  }
  render(
    <LocaleProvider>
      <ShareStory id="relative" title="Giả người quen" />
    </LocaleProvider>,
  );
  return user;
}

describe('ShareStory', () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, 'share');
  });

  it('copies the address of the story where there is no share sheet', async () => {
    const user = setUp();

    await user.click(screen.getByRole('button'));

    expect(await navigator.clipboard.readText()).toBe(`${window.location.origin}/scams#relative`);
    expect(screen.getByRole('status')).not.toBeEmptyDOMElement();
  });

  it('opens the share sheet, and says nothing when it is closed again', async () => {
    const share = vi.fn().mockRejectedValue(new DOMException('closed', 'AbortError'));
    const user = setUp(share);

    await user.click(screen.getByRole('button'));

    expect(share).toHaveBeenCalledWith({
      title: 'Giả người quen',
      url: `${window.location.origin}/scams#relative`,
    });
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });
});
