import { describe, expect, it } from 'vitest';

import { qrContent } from '@/features/scanner/qr/qrText';

describe('qrContent', () => {
  it.each([
    'https://vcb-rewards.com/xac-thuc?ma=1',
    'HTTPS://VCB-REWARDS.COM',
    'vcb-rewards.com',
    'Truy cap https://vcb-rewards.com de nhan qua',
  ])('finds the link in %s', (text) => {
    expect(qrContent(text)).toBe('link');
  });

  it('recognizes a VietQR transfer code, even one that names a domain', () => {
    expect(
      qrContent('00020101021138540010A00000072701240006970436011010126899960208QRIBFTTA53037045802VN'),
    ).toBe('transfer');
    expect(qrContent('00020101021126280010shop.example.vn0110123456789')).toBe('transfer');
  });

  it.each([
    'WIFI:S:quancafe.vn;T:WPA;P:12345678;;',
    'BEGIN:VCARD\nORG:cong-ty.com\nEND:VCARD',
    'mailto:hotro@ngan-hang.com',
    'tel:19001234',
    'Ban so 12',
    '',
  ])('does not call %s a link', (text) => {
    expect(qrContent(text)).toBe('other');
  });
});
