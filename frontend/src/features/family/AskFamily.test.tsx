import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { AskFamily } from '@/features/family/AskFamily';
import { renderWithProviders } from '@/test/renderWithProviders';

const button = () => screen.getByRole('button', { name: 'Ask family by message' });

afterEach(() => {
  Reflect.deleteProperty(navigator, 'share');
});

describe('AskFamily', () => {
  it('copies the signs and the story, where there is no share sheet', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AskFamily signs={['pay', 'hurry']} story="police" />);

    await user.click(button());

    const copied = await navigator.clipboard.readText();
    expect(copied).toContain('- It asks for a transfer');
    expect(copied.match(/^- /gm)).toHaveLength(2);
    expect(copied).toContain('/scams#police');
    expect(screen.getByRole('status')).toHaveTextContent('Question copied.');
  });

  it('names no story when none fits, and opens the share sheet of a phone', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { value: share, configurable: true });
    renderWithProviders(<AskFamily signs={['pay']} story={undefined} />);

    await userEvent.click(button());

    expect(share).toHaveBeenCalledOnce();
    expect(share.mock.calls[0]?.[0].text).not.toContain('/scams');
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });
});
