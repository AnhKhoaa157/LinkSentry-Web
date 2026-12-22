import { domainToASCII, domainToUnicode } from 'node:url';

import { describe, expect, it } from 'vitest';

import { readableHost } from '@/features/scanner/readableHost';

describe('readableHost', () => {
  it.each([
    'binаnce.com',
    'www.shopéevn.com',
    'việtnam.example.vn',
    'đăng-nhập-ngân-hàng.top',
    'аррӏе.com',
    '例え.テスト',
    'münchen-ist-schön-und-größer.de',
    'пример.рф',
    'xn.com',
  ])('reads %s back from its Punycode form', (host) => {
    const asciiHost = domainToASCII(host);

    expect(readableHost(asciiHost)).toBe(domainToUnicode(asciiHost));
    expect(readableHost(asciiHost)).toBe(host);
  });

  it('leaves a plain host alone', () => {
    expect(readableHost('login.example.com')).toBe('login.example.com');
    expect(readableHost('192.0.2.1')).toBe('192.0.2.1');
  });

  it('leaves a label alone that is not valid Punycode', () => {
    expect(readableHost('xn--a_b.com')).toBe('xn--a_b.com');
    expect(readableHost('xn--9999999999.com')).toBe('xn--9999999999.com');
  });
});
