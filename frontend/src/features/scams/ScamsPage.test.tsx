import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';

import { ScamsPage } from '@/features/scams/ScamsPage';
import { SCAM_GROUPS, SCAM_TYPES } from '@/features/scams/scamTypes';
import { renderWithProviders } from '@/test/renderWithProviders';

const stories = () => screen.queryAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);

it('shows the stories of one group, and all of them again', async () => {
  const user = userEvent.setup();
  renderWithProviders(<ScamsPage />);
  expect(stories()).toHaveLength(SCAM_TYPES.length);

  await user.click(screen.getByRole('button', { name: 'Buying, selling' }));

  expect(screen.getByRole('button', { name: 'Buying, selling' })).toHaveAttribute('aria-pressed', 'true');
  expect(stories()).toContain('Fake transfer receipts');
  expect(stories()).not.toContain('Fake bank');
  expect(screen.getByText(`${stories().length} scams.`)).toBeVisible();

  await user.click(screen.getByRole('button', { name: 'All' }));
  expect(stories()).toHaveLength(SCAM_TYPES.length);
});

it('searches every group, whichever one is open', async () => {
  const user = userEvent.setup();
  renderWithProviders(<ScamsPage />);

  await user.click(screen.getByRole('button', { name: 'Buying, selling' }));
  await user.type(screen.getByRole('searchbox'), 'police');

  expect(stories()).toContain('Fake police or officials');
  expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
});

it('has more than three stories in every group', () => {
  for (const group of SCAM_GROUPS) {
    expect(SCAM_TYPES.filter((scam) => scam.group === group).length).toBeGreaterThan(3);
  }
});
