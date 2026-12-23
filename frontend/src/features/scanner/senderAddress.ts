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

/** The sender when {@link text} is nothing but an e-mail address, or `null`. */
export function readSender(text: string): Sender | null {
  const domain = SENDER.exec(text.normalize('NFKC').trim())?.[1]?.toLowerCase();
  return domain === undefined ? null : { domain, isFreeMailbox: FREE_MAILBOXES.test(domain) };
}
