import { describe, expect, it } from 'vitest';

import { unwrapLink } from '@/features/scanner/unwrapLink';

const TARGET = 'https://vcb-xacthuc.top/a?id=1&x=2';
const encoded = encodeURIComponent(TARGET);

describe('unwrapLink', () => {
  it.each([
    `https://l.facebook.com/l.php?u=${encoded}&h=AT0abc`,
    `https://lm.facebook.com/l.php?h=AT0abc&u=${encoded}`,
    `https://www.facebook.com/flx/warn/?u=${encoded}`,
    `https://l.messenger.com/l.php?u=${encoded}`,
    `https://l.instagram.com/?u=${encoded}&e=AT0`,
    `https://l.threads.com/?u=${encoded}`,
    `https://www.google.com/url?q=${encoded}&sa=D&source=gmail`,
    `https://www.google.com.vn/url?sa=t&url=${encoded}`,
    `https://www.google.com/url?q=${encoded}&url=${encoded}`,
    `https://www.youtube.com/redirect?event=video_description&q=${encoded}`,
    `https://www.tiktok.com/link/v2?aid=1988&lang=vi&scene=bio_url&target=${encoded}`,
    `https://eur01.safelinks.protection.outlook.com/?url=${encoded}&data=05`,
    // One wrapped in another.
    `https://l.facebook.com/l.php?u=${encodeURIComponent(`https://www.google.com/url?q=${encoded}`)}`,
  ])('reads the address inside %s', (link) => {
    expect(unwrapLink(link)).toBe(TARGET);
  });

  it.each([
    'https://www.facebook.com/groups/123',
    'https://l.facebook.com/l.php?h=AT0abc',
    'https://www.google.com/search?q=https://vcb-xacthuc.top',
    'https://www.google.com/url?q=javascript:alert(1)',
    // Two addresses: which one opens is up to the site.
    `https://www.google.com/url?q=https://vietcombank.com.vn&url=${encoded}`,
    `https://l.facebook.com/l.php?u=https://vietcombank.com.vn&u=${encoded}`,
    `https://l.facebook.com.evil.top/l.php?u=${encoded}`,
    `https://evil.top/?u=${encoded}`,
    'not a link',
    '',
  ])('leaves %j as it is', (link) => {
    expect(unwrapLink(link)).toBe(link);
  });

  it('does not follow a link that holds itself without end', () => {
    let link = TARGET;
    for (let layer = 0; layer < 8; layer++) {
      link = `https://l.facebook.com/l.php?u=${encodeURIComponent(link)}`;
    }

    expect(unwrapLink(link)).toMatch(/^https:\/\/l\.facebook\.com/);
  });
});
