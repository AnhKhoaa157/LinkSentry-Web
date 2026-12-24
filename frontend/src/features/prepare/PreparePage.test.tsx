import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { PreparePage } from '@/features/prepare/PreparePage';
import { STEP_GROUPS } from '@/features/prepare/steps';
import { SCAM_TYPES } from '@/features/scams/scamTypes';
import { renderWithProviders } from '@/test/renderWithProviders';

const STEPS = STEP_GROUPS.flatMap(({ steps }) => steps);

describe('PreparePage', () => {
  it('keeps the ticks on the device until they are taken back', async () => {
    const user = userEvent.setup();
    const { unmount } = renderWithProviders(<PreparePage />);
    expect(screen.getAllByRole('checkbox')).toHaveLength(STEPS.length);
    expect(screen.getByText(`Done: 0 of ${STEPS.length}`)).toBeVisible();

    await user.click(screen.getByRole('checkbox', { name: /daily transfer limit/ }));
    expect(screen.getByText(`Done: 1 of ${STEPS.length}`)).toBeVisible();
    unmount();

    renderWithProviders(<PreparePage />);
    const limit = screen.getByRole('checkbox', { name: /daily transfer limit/ });
    expect(limit).toBeChecked();
    await user.click(limit);
    expect(localStorage.getItem('linksentry.prepared')).toBeNull();
  });

  it.each(['not json', '{"a":1}', '["a-step-of-another-version"]'])('starts at nothing with %s', (stored) => {
    localStorage.setItem('linksentry.prepared', stored);
    renderWithProviders(<PreparePage />);
    expect(screen.getByText(/^Done: 0/)).toBeVisible();
  });

  it('only leads to scams that the page has', () => {
    const scams = SCAM_TYPES.map(({ id }) => `/scams#${id}`);
    for (const { more } of STEPS) {
      if (more?.startsWith('/scams') === true) {
        expect(scams).toContain(more);
      }
    }
  });
});
