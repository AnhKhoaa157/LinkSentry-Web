import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';

import { BankHotline } from '@/features/help/BankHotline';
import { renderWithProviders } from '@/test/renderWithProviders';

it('offers banks and wallets only, and dials the chosen one', async () => {
  const user = userEvent.setup();
  renderWithProviders(<BankHotline />);

  const select = screen.getByLabelText('Bank or wallet');
  expect(within(select).getByRole('option', { name: 'MoMo' })).toBeInTheDocument();
  expect(within(select).queryByRole('option', { name: 'Giao Hàng Tiết Kiệm' })).not.toBeInTheDocument();
  expect(screen.queryByRole('link')).not.toBeInTheDocument();

  await user.selectOptions(select, 'Vietcombank');
  expect(screen.getByRole('link', { name: 'Call 1900 54 54 13' })).toHaveAttribute('href', 'tel:1900545413');
});
