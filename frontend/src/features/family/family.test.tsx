import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { CallFamily } from '@/features/family/CallFamily';
import { dialledNumber } from '@/features/family/familyContact';
import { FamilyForm } from '@/features/family/FamilyForm';
import { renderWithProviders } from '@/test/renderWithProviders';

const KEY = 'linksentry.family';

describe('dialledNumber', () => {
  it.each([
    ['0912 345 678', '0912345678'],
    ['+84 912 345 678', '0912345678'],
    ['(024) 3825 1234', '02438251234'],
    ['+61 412 345 678', '+61412345678'],
  ])('dials %s', (written, dialled) => {
    expect(dialledNumber(written)).toBe(dialled);
  });

  it.each(['', '123', '113', '1900 1234', '4111 1111 1111 1111', 'mẹ', 'tel:0912345678;x=1'])(
    'refuses %j',
    (written) => {
      expect(dialledNumber(written)).toBeNull();
    },
  );
});

describe('the person to call', () => {
  it('is offered on this device once saved, and gone once removed', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <>
        <FamilyForm />
        <CallFamily offersToSave />
      </>,
    );
    expect(screen.getByRole('link', { name: /Save the number/ })).toHaveAttribute(
      'href',
      '/prepare#family-contact',
    );

    await user.type(screen.getByLabelText(/^Name/), '  My daughter ');
    await user.type(screen.getByLabelText('Phone number'), '0912 345 678');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByRole('link', { name: 'Call My daughter' })).toHaveAttribute('href', 'tel:0912345678');
    expect(JSON.parse(localStorage.getItem(KEY) ?? '')).toEqual({
      name: 'My daughter',
      number: '0912345678',
    });

    await user.click(screen.getByRole('button', { name: 'Remove this number' }));
    expect(screen.queryByRole('link', { name: /^Call/ })).not.toBeInTheDocument();
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it('says what is missing, next to the field', async () => {
    const user = userEvent.setup();
    renderWithProviders(<FamilyForm />);
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByLabelText(/^Name/)).toHaveFocus();
    expect(screen.getByRole('alert')).toHaveTextContent('Write a name');

    await user.type(screen.getByLabelText(/^Name/), 'Mum');
    await user.type(screen.getByLabelText('Phone number'), '1900 1234');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByLabelText('Phone number')).toHaveFocus();
    expect(screen.getByRole('alert')).toHaveTextContent('does not look right');
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it.each(['not json', '{"name":"x"}', '{"name":"x","number":"javascript:alert(1)"}'])(
    'ignores %s in the storage',
    (stored) => {
      localStorage.setItem(KEY, stored);
      const { container } = renderWithProviders(<CallFamily />);
      expect(container.querySelector('a')).toBeNull();
    },
  );
});
