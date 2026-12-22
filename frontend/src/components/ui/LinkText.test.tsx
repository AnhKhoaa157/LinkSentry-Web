import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { LinkText } from '@/components/ui/LinkText';

describe('LinkText', () => {
  it.each([
    ['https://a-b.247.site/momo.vn?x=1', 'https://|a-b|.247|.site/|momo|.vn?|x=|1'],
    ['example.com', 'example|.com'],
    ['', ''],
  ])('may wrap %j between its parts and keeps its text', (link, wraps) => {
    const { container } = render(<LinkText>{link}</LinkText>);

    expect(container).toHaveTextContent(link, { normalizeWhitespace: false });
    expect(container.innerHTML.replaceAll('<wbr>', '|').replaceAll('&amp;', '&')).toBe(wraps);
  });
});
