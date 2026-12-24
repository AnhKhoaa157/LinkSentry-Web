import type { MessageSign, SignQuotes } from '@/features/scanner/messageSigns';
import type { PhoneNumber } from '@/features/scanner/phoneNumber';
import type { QrAction } from '@/features/scanner/qr/qrAction';
import type { Transfer } from '@/features/scanner/qr/transferCode';

export const NOTICE_KEYS = {
  receiving: 'scanner.shared.receiving',
  missing: 'scanner.shared.missing',
  unwrapped: 'scanner.unwrapped',
  extracted: 'scanner.message.oneLink',
  signsOnly: 'scanner.message.noLink',
  sample: 'scanner.sample',
  sender: 'scanner.sender.scanned',
  imageText: 'scanner.image.text',
  qrLink: 'scanner.qr.link',
  qrTransfer: 'scanner.qr.transfer',
  pasteEmpty: 'scanner.paste.empty',
  pasteBlocked: 'scanner.paste.blocked',
} as const;

/** What the box holds and what the browser itself found in it; the score comes from the server. */
export interface ScannerView {
  readonly text: string;
  /** All that was pasted, of which the box may only keep the link. It stays in this page. */
  readonly message: string;
  readonly phone: PhoneNumber | null;
  readonly transfer: Transfer | null;
  /** What a QR code without a link does. */
  readonly qrAction: QrAction | null;
  /** A free mailbox, as in "gmail.com", that a message came from. */
  readonly freeMailbox: string | null;
  readonly messageLinks: readonly string[];
  readonly signs: readonly MessageSign[];
  readonly quotes: SignQuotes;
  readonly messagePhones: readonly PhoneNumber[];
  /** A message without a link in which nothing stood out. */
  readonly isUnclear: boolean;
  /** The key of its text, which follows the language of the page. */
  readonly clientError: string | null;
  readonly notice: keyof typeof NOTICE_KEYS | null;
}

export const EMPTY_VIEW: ScannerView = {
  text: '',
  message: '',
  phone: null,
  transfer: null,
  qrAction: null,
  freeMailbox: null,
  messageLinks: [],
  signs: [],
  quotes: {},
  messagePhones: [],
  isUnclear: false,
  clientError: null,
  notice: null,
};
