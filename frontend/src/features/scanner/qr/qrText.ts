import { findLinks } from '@/features/scanner/findLinks';

/** What a QR code holds, as far as the scanner cares. */
export type QrContent = 'link' | 'transfer' | 'other';

/** EMVCo payment codes, VietQR included, always open with this version field. */
const PAYMENT_CODE = /^\s*000201/;

/** Codes that a phone acts on itself. A network name or a contact may look like a domain. */
const OTHER_ACTION =
  /^\s*(?:wifi|tel|sms|smsto|mailto|matmsg|mecard|geo|begin|otpauth|otpauth-migration|tg):/i;

export function qrContent(text: string): QrContent {
  if (PAYMENT_CODE.test(text)) {
    return 'transfer';
  }
  return !OTHER_ACTION.test(text) && findLinks(text).length > 0 ? 'link' : 'other';
}
