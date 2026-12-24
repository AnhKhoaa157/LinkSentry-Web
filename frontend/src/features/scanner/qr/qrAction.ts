/** What a phone would do with a QR code that holds neither a web link nor a payment. */
export type QrAction =
  /** Opens the reader's own account on the device that shows the code. */
  | { readonly kind: 'login' | 'secret' | 'app' | 'contact' | 'mail' | 'map' }
  | { readonly kind: 'call'; readonly number: string }
  | { readonly kind: 'sms'; readonly number: string; readonly text: string }
  | { readonly kind: 'wifi'; readonly name: string }
  | { readonly kind: 'text'; readonly text: string };

/** Telegram's own link for it, and the codes that WhatsApp shows on a computer. */
const LOGIN = /^(?:tg:\/\/login\b|\d@[\w+/=-]{20,},)/i;
const SMS = /^sms(?:to)?:\s*([+\d\s.-]*)(?:[:?]([\s\S]*))?$/i;
const WIFI_NAME = /[:;]S:((?:\\.|[^;\\])*)/i;

const ACTIONS: readonly (readonly [RegExp, 'secret' | 'contact' | 'mail' | 'map' | 'app'])[] = [
  [/^otpauth(?:-migration)?:/i, 'secret'],
  [/^(?:begin:vcard|mecard:)/i, 'contact'],
  [/^(?:mailto|matmsg):/i, 'mail'],
  [/^geo:/i, 'map'],
  [/^[a-z][a-z\d+.-]*:\/\//i, 'app'],
];

export function readQrAction(code: string): QrAction {
  const text = code.trim();
  if (LOGIN.test(text)) {
    return { kind: 'login' };
  }
  if (/^tel:/i.test(text)) {
    return { kind: 'call', number: text.slice('tel:'.length).trim() };
  }
  const sms = SMS.exec(text);
  if (sms !== null) {
    return { kind: 'sms', number: sms[1]?.trim() ?? '', text: messageIn(sms[2] ?? '') };
  }
  if (/^wifi:/i.test(text)) {
    return { kind: 'wifi', name: (WIFI_NAME.exec(text)?.[1] ?? '').replace(/\\(.)/g, '$1') };
  }
  const kind = ACTIONS.find(([pattern]) => pattern.test(text))?.[1];
  return kind === undefined ? { kind: 'text', text } : { kind };
}

/** "smsto:" writes the message as it is, "sms:" as a query. */
function messageIn(rest: string): string {
  if (!/^body=/i.test(rest)) {
    return rest.trim();
  }
  return (new URLSearchParams(rest).get('body') ?? '').trim();
}
