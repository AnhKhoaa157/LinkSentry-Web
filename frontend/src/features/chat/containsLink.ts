/**
 * Spots a pasted link so it can be answered locally and never sent to the AI.
 * The backend redacts links again; this only saves the visitor a round trip.
 * The Unicode checks keep Vietnamese text with a missing space from matching.
 */
const LINK =
  /[a-z][a-z0-9+.-]*:\/\/|\bwww\.|\b\d{1,3}(\.\d{1,3}){3}\b|(?<![\p{L}\p{N}])[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,24}(?![\p{L}\p{N}])/iu;

export function containsLink(text: string): boolean {
  return LINK.test(text);
}
