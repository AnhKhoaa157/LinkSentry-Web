import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { MessageSigns } from '@/features/scanner/components/MessageSigns';
import { renderWithProviders } from '@/test/renderWithProviders';

describe('MessageSigns', () => {
  it('leaves no space between the quoted words and the quotation marks', () => {
    renderWithProviders(
      <MessageSigns
        signs={['threat', 'pay']}
        quotes={{
          threat: { before: 'I put you as', words: 'the reference', after: '' },
          pay: { before: '', words: 'send 5 million', after: 'by noon' },
        }}
        helpLink={null}
        payLink={null}
      />,
    );

    const quotes = screen.getAllByRole('listitem').map((item) => item.querySelector('q')?.textContent);
    expect(quotes).toEqual(['I put you as the reference', 'send 5 million by noon']);
  });
});
