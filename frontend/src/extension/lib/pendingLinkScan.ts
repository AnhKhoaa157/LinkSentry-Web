/**
 * Hand-off for the context-menu actions "Check this link" and "Check the selected text".
 *
 * The service worker cannot show a result, so it parks the links the user chose
 * in `chrome.storage.session` and opens the popup, which takes them exactly
 * once. Of a selected text only its links, the names of the scam signs in it and of the stories they
 * lead to, the organisations it names, the phone
 * numbers worth a word, the domain of a sender's address or a payment code are parked, never the
 * text itself. Session storage stays in memory: it is never
 * written to disk, it is cleared when the browser closes, and only the extension's
 * own pages and service worker can read it. The entry also expires after a minute, so a link
 * the user never got to is not scanned later by surprise.
 *
 * Nothing here logs or renders a link.
 */
import { TIER_LIMITS } from '@/features/license/tiers';
import { readStories, type RelatedScams } from '@/features/scams/relatedScam';
import { MESSAGE_SIGNS, type MessageSign } from '@/features/scanner/messageSigns';

export const PENDING_LINK_KEY = 'linksentry.pendingLinkScan';
export const PENDING_LINK_TTL_MS = 60_000;

/** Same ceiling the API enforces, so an oversized link is dropped before it is parked. */
const MAX_LINK_LENGTH = 2048;

/** The most links any license may scan at once; a selected page can hold hundreds. */
const MAX_LINKS = TIER_LIMITS.TEAM.batch;

interface PendingLinks {
  /** Empty when the selected text held no link, so that the popup can say so. */
  readonly urls: readonly string[];
  /** What else stood out in the selected text, see `messageSigns.ts`. */
  readonly signs: readonly MessageSign[];
  /** The story on the scams page that each sign leads to, see `relatedScam.ts`. */
  readonly stories: RelatedScams;
  /** The ids of the organisations that a selected message names, see `officialSites.ts`. */
  readonly sites: readonly string[];
  /** The selected number, or the foreign and paid ones in a selected text. */
  readonly phones: readonly string[];
  /** The domain when the selected text is an e-mail address. It is in `urls` too if it is worth a score. */
  readonly sender: string | null;
  /** The selected payment code, or only its opening when it cannot be read. */
  readonly code: string | null;
  /** Whether the selected text was as long as a message, rather than a word or two. */
  readonly isMessage: boolean;
}

interface StoredPendingLinks extends PendingLinks {
  readonly expiresAt: number;
}

/** True only for an absolute http(s) URL within the API's length limit. */
export function isScannableLink(value: unknown): value is string {
  if (typeof value !== 'string' || value.length === 0 || value.length > MAX_LINK_LENGTH) {
    return false;
  }
  try {
    const { protocol } = new URL(value);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}

/** Parks the links for the popup, leaving out what cannot be scanned. */
export async function parkPendingLinks(
  { urls, signs, stories, sites, phones, sender, code, isMessage }: PendingLinks,
  now: number = Date.now(),
): Promise<void> {
  const entry: StoredPendingLinks = {
    urls: urls.filter(isScannableLink).slice(0, MAX_LINKS),
    signs,
    stories,
    sites,
    phones,
    sender,
    code,
    isMessage,
    expiresAt: now + PENDING_LINK_TTL_MS,
  };
  await chrome.storage.session.set({ [PENDING_LINK_KEY]: entry });
}

/**
 * Removes and returns the parked links. Returns null when there are none, they
 * have expired, the entry is malformed, or session storage is unavailable. Also
 * clears the toolbar badge that marks a waiting request.
 */
export async function takePendingLinks(now: number = Date.now()): Promise<PendingLinks | null> {
  const session = typeof chrome === 'undefined' ? undefined : chrome.storage?.session;
  if (!session) {
    return null;
  }

  let stored: unknown;
  try {
    stored = (await session.get(PENDING_LINK_KEY))[PENDING_LINK_KEY];
    if (stored === undefined) {
      return null;
    }
    await session.remove(PENDING_LINK_KEY);
  } catch {
    return null;
  }
  void clearPendingBadge();

  if (typeof stored !== 'object' || stored === null) {
    return null;
  }
  const { urls, signs, stories, sites, phones, sender, code, isMessage, expiresAt } = stored as Partial<
    Record<keyof StoredPendingLinks, unknown>
  >;
  if (typeof expiresAt !== 'number' || expiresAt < now) {
    return null;
  }
  if (!Array.isArray(urls) || !Array.isArray(signs) || !Array.isArray(phones)) {
    return null;
  }
  const known = MESSAGE_SIGNS.filter((sign) => signs.includes(sign));
  return urls.every(isScannableLink)
    ? {
        urls,
        signs: known,
        stories: readStories(stories, known),
        sites: Array.isArray(sites) ? sites.filter((site) => typeof site === 'string') : [],
        phones: phones.filter((phone) => typeof phone === 'string'),
        sender: typeof sender === 'string' ? sender : null,
        code: typeof code === 'string' ? code : null,
        isMessage: isMessage === true,
      }
    : null;
}

/** Marks the toolbar icon so the user knows a link is waiting when the popup could not open by itself. */
export async function showPendingBadge(): Promise<void> {
  try {
    await chrome.action.setBadgeBackgroundColor({ color: '#0b5d95' });
    await chrome.action.setBadgeText({ text: '1' });
  } catch {
    // A missing badge only costs the visual hint; the parked link still expires on schedule.
  }
}

async function clearPendingBadge(): Promise<void> {
  try {
    await chrome.action?.setBadgeText({ text: '' });
  } catch {
    // Nothing to undo if the badge API is unavailable.
  }
}
