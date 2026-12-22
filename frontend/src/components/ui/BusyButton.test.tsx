import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';

import { BusyButton } from '@/components/ui/BusyButton';

it('ignores presses while busy, also Enter in a field, and keeps the focus', async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
  const form = (isBusy: boolean) => (
    <form onSubmit={onSubmit}>
      <input aria-label="Field" />
      <BusyButton type="submit" isBusy={isBusy}>
        Send
      </BusyButton>
    </form>
  );
  const { rerender } = render(form(false));
  const button = screen.getByRole('button', { name: 'Send' });

  await user.click(button);
  expect(onSubmit).toHaveBeenCalledOnce();

  rerender(form(true));
  expect(button).toHaveFocus();
  await user.click(button);
  await user.type(screen.getByLabelText('Field'), '{Enter}');
  expect(onSubmit).toHaveBeenCalledOnce();
});
