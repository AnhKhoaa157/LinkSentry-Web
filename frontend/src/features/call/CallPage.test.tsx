import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { CALLERS } from '@/features/call/callers';
import { CallPage } from '@/features/call/CallPage';
import { HOTLINES } from '@/features/official/hotlines';
import { SCAM_TYPES } from '@/features/scams/scamTypes';
import { renderWithProviders } from '@/test/renderWithProviders';

describe('CallPage', () => {
  it('says how to check the chosen caller, and offers the hotline that they publish', async () => {
    const user = userEvent.setup();
    renderWithProviders(<CallPage />);
    expect(screen.getAllByRole('radio')).toHaveLength(CALLERS.length);
    expect(screen.queryByText('Check it yourself:')).not.toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: 'A phone company about your SIM' }));
    expect(screen.getByText(/dial ##21#/)).toBeVisible();
    expect(screen.getByRole('link', { name: 'Viettel: 1800 8098' })).toHaveAttribute('href', 'tel:18008098');

    await user.click(screen.getByRole('radio', { name: 'A bank or an e-wallet' }));
    expect(screen.queryByText(/dial ##21#/)).not.toBeInTheDocument();
    await user.selectOptions(screen.getByRole('combobox', { name: 'Bank or wallet' }), 'Vietcombank');
    expect(screen.getByRole('link', { name: 'Call 1900 54 54 13' })).toBeVisible();
  });

  it('never gives a verdict, in either language', () => {
    expect(JSON.stringify(CALLERS)).not.toMatch(/an toàn|lừa đảo|\b(?:safe|scammer|fraud)\b/i);
  });

  it('only leads to scams and hotlines that exist', () => {
    const scams = SCAM_TYPES.map(({ id }) => `/scams#${id}`);
    const owners = HOTLINES.map(({ id }) => id);
    for (const { more, hotlines } of CALLERS) {
      expect(scams).toContain(more);
      expect(owners).toEqual(expect.arrayContaining(hotlines === 'banks' ? [] : [...hotlines]));
    }
  });
});
