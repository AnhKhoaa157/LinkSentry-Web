import { describe, expect, it } from 'vitest';

import { readTransfer } from '@/features/scanner/qr/transferCode';

// Written by another implementation, the npm package vietnam-qr-pay.
const FIXED =
  '00020101021238570010A00000072701270006970436011300110012345670208QRIBFTTA5303704540715000005802VN62180814Tien coc phong63041BC2';
const OPEN = '00020101021138540010A00000072701240006970422011009876543210208QRIBFTTA53037045802VN6304AF19';
const CARD =
  '00020101021138600010A00000072701300006970415011697041512345678900208QRIBFTTC53037045802VN63041966';

describe('readTransfer', () => {
  it('reads the bank, account, amount and message', () => {
    expect(readTransfer(FIXED)).toEqual({
      bank: 'Vietcombank',
      account: '0011001234567',
      amount: 1_500_000,
      note: 'Tien coc phong',
      isCard: false,
    });
  });

  it('reads a code that leaves the amount to the payer, and one to a card', () => {
    expect(readTransfer(` ${OPEN}\n`)).toMatchObject({ bank: 'MB Bank', amount: null, note: null });
    expect(readTransfer(CARD)).toMatchObject({ account: '9704151234567890', isCard: true });
  });

  it('refuses a code that was changed or cut short, and any other text', () => {
    expect(readTransfer(FIXED.replace('0011001234567', '0011001234568'))).toBeNull();
    expect(readTransfer(FIXED.slice(0, -10))).toBeNull();
    expect(readTransfer('00020101021126280010shop.example.vn0110123456789')).toBeNull();
    expect(readTransfer('https://example.com')).toBeNull();
    expect(readTransfer('')).toBeNull();
  });
});
