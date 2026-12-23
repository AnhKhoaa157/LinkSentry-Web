import { findWrittenLinks } from '@/features/scanner/findLinks';

/**
 * Spots a pasted link so it can be answered locally and never sent to the AI.
 * The backend redacts links again; this only saves the visitor a round trip.
 * The Unicode checks keep Vietnamese text with a missing space from matching. No site ends in
 * ".hcm" or the file endings, so "TP.HCM" and "cap-nhat.apk" are no links.
 */
const LINK =
  /[a-z][a-z0-9+.-]*:\/\/|\bwww\.|\b\d{1,3}(\.\d{1,3}){3}\b|(?<![\p{L}\p{N}])(?![a-z0-9-]+(?:\.\d+)*\.(?:hcm|pdf|docx?|xlsx?|jpe?g|png|apk|exe|rar|txt|html|js)(?![\p{L}\p{N}/]|[.:?#-][\p{L}\p{N}]))[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,24}(?![\p{L}\p{N}])/iu;

/** Not the name before the host of a link, as in "bank.example@evil.example/login". */
const EMAIL =
  /[^\s@<>"(),;:/\\]{1,64}@(?:[\p{L}\p{M}\p{N}-]{1,63}\.){1,10}\p{L}{2,24}(?!\.?[\p{L}\p{M}\p{N}/@-]|[:?#]\S)/giu;

/** Letters of other alphabets can pass for a-z in the name of a site, or be an accent too many. */
export function containsLink(text: string): boolean {
  return LINK.test(text) || findWrittenLinks(text).length > 0;
}

/** What must stay out of the chat. With both, the link matters more. */
export function privatePart(text: string): 'link' | 'email' | null {
  const withoutEmails = text.replace(EMAIL, ' ');
  return containsLink(withoutEmails) ? 'link' : withoutEmails !== text ? 'email' : null;
}
