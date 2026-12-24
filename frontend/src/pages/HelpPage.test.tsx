import { screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';

import { HelpPage } from '@/pages/HelpPage';
import { renderWithProviders } from '@/test/renderWithProviders';

it('has steps for every situation it lists', () => {
  renderWithProviders(<HelpPage />);

  const links = within(screen.getByRole('navigation', { name: 'What happened?' })).getAllByRole('link');
  expect(links).toHaveLength(7);
  for (const link of links) {
    const section = screen.getByRole('region', { name: link.textContent });
    expect(link).toHaveAttribute('href', `#${section.id}`);
    expect(within(section).getAllByRole('listitem').length).toBeGreaterThan(2);
  }
});
