import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { PayPage } from '@/features/pay/PayPage';
import { PAY_QUESTIONS } from '@/features/pay/questions';
import { SCAM_TYPES } from '@/features/scams/scamTypes';
import { renderWithProviders } from '@/test/renderWithProviders';

describe('PayPage', () => {
  it('says what to do about each line that is ticked, and takes it back', async () => {
    const user = userEvent.setup();
    renderWithProviders(<PayPage />);
    expect(screen.getAllByRole('checkbox')).toHaveLength(PAY_QUESTIONS.length);
    expect(screen.getByRole('heading', { name: 'You ticked nothing yet' })).toBeVisible();

    await user.click(screen.getByRole('checkbox', { name: /push me to pay now/ }));
    expect(screen.getByText(/Take ten minutes/)).toBeVisible();
    await user.click(screen.getByRole('checkbox', { name: /share my screen/ }));
    expect(screen.getByRole('heading', { name: /Lines ticked: 2/ })).toBeVisible();
    expect(screen.getByRole('link', { name: /^Read more: They asked me to install/ })).toHaveAttribute(
      'href',
      '/help#installed',
    );

    await user.click(screen.getByRole('checkbox', { name: /push me to pay now/ }));
    expect(screen.queryByText(/Take ten minutes/)).not.toBeInTheDocument();
  });

  it('never gives a verdict, in either language', () => {
    renderWithProviders(<PayPage />);
    expect(document.body).not.toHaveTextContent(/\b(?:safe|scammer|fraud)\b/i);
    expect(JSON.stringify(PAY_QUESTIONS)).not.toMatch(/an toàn|lừa đảo/i);
  });

  it('only leads to scams that the page has', () => {
    const ids = SCAM_TYPES.map(({ id }) => id);
    for (const { more } of PAY_QUESTIONS) {
      if (more?.startsWith('/scams#') === true) {
        expect(ids).toContain(more.slice('/scams#'.length));
      }
    }
  });
});
