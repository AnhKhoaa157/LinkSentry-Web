/**
 * Reads a VietQR code: which account the money would go to. The code is only text, so nothing is
 * looked up or sent, and it cannot tell whose account it is.
 */

/** The banks of Vietnam by the number that codes use for them. */
const BANKS =
  '970400:SaigonBank 970403:Sacombank 970405:Agribank 970406:Vikki_Bank 970407:Techcombank 970408:GPBank ' +
  '970409:Bac_A_Bank 970410:Standard_Chartered 970412:PVcomBank 970414:MBV_(OceanBank) 970415:VietinBank ' +
  '970416:ACB 970418:BIDV 970419:NCB 970421:VRB 970422:MB_Bank 970423:TPBank 970424:Shinhan_Bank ' +
  '970425:ABBANK 970426:MSB 970427:VietABank 970428:Nam_A_Bank 970429:SCB 970430:PGBank 970431:Eximbank ' +
  '970432:VPBank 970433:VietBank 970434:Indovina_Bank 970436:Vietcombank 970437:HDBank 970438:BaoViet_Bank ' +
  '970439:Public_Bank 970440:SeABank 970441:VIB 970442:Hong_Leong_Bank 970443:SHB 970444:CBBank ' +
  '970446:Co-opBank 970448:OCB 970449:LPBank 970452:KienlongBank 970454:BVBank 970457:Woori_Bank 970458:UOB ' +
  '422589:CIMB 458761:HSBC 546034:Cake 546035:Ubank 668888:KBank 796500:DBS 963388:Timo 971005:Viettel_Money ' +
  '971011:VNPT_Money 971025:MoMo';

const BANK_BY_NUMBER = new Map(
  BANKS.split(' ').map((entry) => entry.replaceAll('_', ' ').split(':') as [string, string]),
);

export interface Transfer {
  /** The number of a bank whose name is not known here. */
  readonly bank: string;
  readonly account: string;
  /** In dong. Null when the payer types the amount. */
  readonly amount: number | null;
  readonly note: string | null;
  /** To a card number instead of an account number. */
  readonly isCard: boolean;
}

/** The fields of a code, each written as two digits of name, two of length, then the value. */
function fieldsOf(code: string): ReadonlyMap<string, string> | null {
  const fields = new Map<string, string>();
  const characters = [...code];
  for (let at = 0; at < characters.length;) {
    const head = characters.slice(at, at + 4).join('');
    const length = Number(head.slice(2));
    const value = characters.slice(at + 4, at + 4 + length);
    if (!/^\d{4}$/.test(head) || value.length < length) {
      return null;
    }
    fields.set(head.slice(0, 2), value.join(''));
    at += 4 + length;
  }
  return fields;
}

/** The checksum that ends every code, CRC-16/CCITT-FALSE. */
function checksum(text: string): string {
  let crc = 0xffff;
  for (const byte of new TextEncoder().encode(text)) {
    crc ^= byte << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = ((crc & 0x8000) !== 0 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/** The transfer in a VietQR code, or `null` for any other text and for a code that is damaged. */
export function readTransfer(text: string): Transfer | null {
  const code = text.trim();
  // A wrong digit read here would show another account than the bank would.
  if (!code.startsWith('000201') || checksum(code.slice(0, -4)) !== code.slice(-4).toUpperCase()) {
    return null;
  }
  const fields = fieldsOf(code);
  const service = fieldsOf(fields?.get('38') ?? '');
  const receiver = fieldsOf(service?.get('01') ?? '');
  const bank = receiver?.get('00') ?? '';
  const account = receiver?.get('01') ?? '';
  if (service?.get('00') !== 'A000000727' || !/^\d{6}$/.test(bank) || account === '') {
    return null;
  }
  const amount = Number(fields?.get('54') ?? '');
  return {
    bank: BANK_BY_NUMBER.get(bank) ?? bank,
    account,
    amount: Number.isFinite(amount) && amount > 0 ? amount : null,
    note:
      fieldsOf(fields?.get('62') ?? '')
        ?.get('08')
        ?.trim() || null,
    isCard: service.get('02') === 'QRIBFTTC',
  };
}
