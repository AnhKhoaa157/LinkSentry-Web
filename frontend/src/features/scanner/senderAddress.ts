/**
 * The address alone, or as mail apps show and copy it: From: "Vietcombank" <no-reply@example.com>.
 * A link to write to it may go on with a subject.
 */
const SENDER =
  /^(?:mailto:|(?:from|sender|từ|người gửi)\s*:)?(?:[^<>@]{0,100}<)?\s*[^\s@<>"/\\:;,()]{1,64}@((?:[\p{L}\p{N}](?:[\p{L}\p{M}\p{N}-]{0,61}[\p{L}\p{M}\p{N}])?\.){1,10}[\p{L}\p{M}\p{N}-]{2,59})\s*(?:\?\S*)?>?[\s.,;]*$/iu;

/** Anyone can open a mailbox here within minutes. */
const FREE_MAILBOXES =
  /^(?:gmail\.com|googlemail\.com|(?:yahoo|ymail|rocketmail)\.com(?:\.\p{L}{2})?|yahoo\.\p{L}{2}|(?:outlook|hotmail|live|msn)\.(?:com(?:\.\p{L}{2})?|\p{L}{2})|icloud\.com|me\.com|aol\.com|proton(?:mail)?\.(?:com|me)|pm\.me|gmx\.(?:com|net|de)|mail\.(?:com|ru)|yandex\.(?:com|ru)|zohomail\.com|tutanota\.com|qq\.com|163\.com|126\.com)$/iu;

export interface Sender {
  /** What stands after the "@"; the part before it names a person and is never used. */
  readonly domain: string;
  readonly isFreeMailbox: boolean;
}

/** The line of a copied mail that names its sender. */
const SENDER_LINE = /^[^\S\n]*(?:from|sender|từ|người gửi)[^\S\n]*:.*$/imu;

/**
 * The sender when {@link text} is nothing but an e-mail address, or a mail copied with the lines above
 * it. `null` for an address in the middle of a message, which need not be the sender's.
 */
export function readSender(text: string): Sender | null {
  const trimmed = text.normalize('NFKC').trim();
  const [firstLine = ''] = trimmed.split('\n', 1);
  // Mail sites show the sender without a label, above everything else.
  const line = SENDER_LINE.exec(trimmed)?.[0] ?? (firstLine.trimEnd().endsWith('>') ? firstLine : trimmed);
  const domain = SENDER.exec(line.trim())?.[1]?.toLowerCase();
  return domain === undefined ? null : { domain, isFreeMailbox: FREE_MAILBOXES.test(domain) };
}
