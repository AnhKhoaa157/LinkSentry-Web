import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { LossReport } from '@/features/help/LossReport';
import { apiClient } from '@/lib/api/client';
import { renderWithProviders } from '@/test/renderWithProviders';

describe('LossReport', () => {
  it('puts only what was filled in into the text, and keeps it on the device', async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    const store = vi.spyOn(Storage.prototype, 'setItem');
    const post = vi.spyOn(apiClient, 'post');
    renderWithProviders(<LossReport />);
    await user.click(screen.getByText('Prepare what to tell your bank and the police'));
    expect(screen.queryByRole('button', { name: 'Copy the text' })).toBeNull();

    await user.type(screen.getByLabelText('Amount'), ' 5,000,000 VND ');
    await user.type(screen.getByLabelText('Sent to'), 'Example Bank, 0011001234567');
    await user.click(screen.getByRole('button', { name: 'Copy the text' }));

    expect(writeText).toHaveBeenCalledWith(
      [
        'I think I was scammed into sending money.',
        'Amount: 5,000,000 VND',
        'Sent to: Example Bank, 0011001234567',
        'Please contact the receiving bank and ask them to hold the money.',
      ].join('\n'),
    );
    expect(await screen.findByText('Copied.')).toBeInTheDocument();
    expect(JSON.stringify(store.mock.calls)).not.toMatch(/5,000,000|0011001234567/);
    expect(post).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText('Amount'), '1');
    expect(screen.queryByText('Copied.')).toBeNull();
  });

  it('prints a letter that leaves the name and the ID number to be written by hand', async () => {
    const user = userEvent.setup();
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    renderWithProviders(<LossReport />);
    await user.click(screen.getByText('Prepare what to tell your bank and the police'));
    expect(document.querySelector('.police-letter')).toBeNull();

    await user.type(screen.getByLabelText('Amount'), '5,000,000 VND');
    await user.click(screen.getByRole('button', { name: 'Print a letter for the police' }));

    expect(print).toHaveBeenCalledOnce();
    const letter = document.querySelector('.police-letter');
    expect(letter).toHaveTextContent('ĐƠN TRÌNH BÁO');
    expect(letter).toHaveTextContent('Số tiền: 5,000,000 VND');
    expect(letter).toHaveTextContent('Số căn cước:');
  });
});
