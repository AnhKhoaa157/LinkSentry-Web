/**
 * Service worker for the context-menu items.
 *
 * Right-clicking an http(s) link offers "Check this link"; right-clicking a
 * selected text offers to check it. Choosing one parks the links, and the scam
 * signs, names of organisations, phone numbers, sender's domain or payment code found in the text, for the popup (see `pendingLinkScan.ts`) and opens the
 * popup, which scans the links. A link that a site such as Facebook wrapped is
 * parked as the address inside it (see `unwrapLink.ts`).
 * When the browser will not open the popup programmatically, a badge on the
 * toolbar icon asks the user to click it instead.
 *
 * The worker never calls the API, never logs, and never keeps a link beyond
 * the session-storage hand-off. The selected text itself goes nowhere. Listeners
 * are registered synchronously at the top level, as Manifest V3 requires for events
 * to wake the worker.
 */
import { isScannableLink, parkPendingLinks, showPendingBadge } from '@/extension/lib/pendingLinkScan';
import { mentionedSites } from '@/features/official/findSites';
import { findLinks } from '@/features/scanner/findLinks';
import { relatedScams } from '@/features/scams/relatedScam';
import { isMessage, linkSigns, readMessage } from '@/features/scanner/messageSigns';
import { withoutNameBeforeHost } from '@/features/scanner/nameBeforeHost';
import { findCostlyNumbers, readPhoneNumber } from '@/features/scanner/phoneNumber';
import { qrContent } from '@/features/scanner/qr/qrText';
import { readTransfer } from '@/features/scanner/qr/transferCode';
import { readSender } from '@/features/scanner/senderAddress';
import { unwrapLink } from '@/features/scanner/unwrapLink';
import { getBrowserLocale, isLocale, type Locale } from '@/lib/i18n/locale';
import { LOCALE_STORAGE_KEY } from '@/lib/i18n/localeStorage';
import { dictionaries, type TranslationKey } from '@/lib/i18n/translations';

export const CHECK_LINK_MENU_ID = 'linksentry-check-link';
export const CHECK_SELECTION_MENU_ID = 'linksentry-check-selection';

const MENU_TITLES: Record<string, TranslationKey> = {
  [CHECK_LINK_MENU_ID]: 'contextMenu.checkLink',
  [CHECK_SELECTION_MENU_ID]: 'contextMenu.checkSelection',
};

async function preferredLocale(): Promise<Locale> {
  try {
    const value: unknown = (await chrome.storage.local.get(LOCALE_STORAGE_KEY))[LOCALE_STORAGE_KEY];
    if (typeof value === 'string' && isLocale(value)) {
      return value;
    }
  } catch {
    // Fall back to the browser language below.
  }
  return getBrowserLocale();
}

async function createMenu(): Promise<void> {
  const dictionary = dictionaries[await preferredLocale()];
  await chrome.contextMenus.removeAll();
  chrome.contextMenus.create({
    id: CHECK_LINK_MENU_ID,
    title: dictionary['contextMenu.checkLink'],
    contexts: ['link'],
    targetUrlPatterns: ['http://*/*', 'https://*/*'],
  });
  chrome.contextMenus.create({
    id: CHECK_SELECTION_MENU_ID,
    title: dictionary['contextMenu.checkSelection'],
    contexts: ['selection'],
  });
}

function openPopup(): Promise<void> {
  try {
    return chrome.action.openPopup();
  } catch (error) {
    return Promise.reject(error);
  }
}

chrome.runtime.onInstalled.addListener(() => {
  void createMenu();
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  const next: unknown = changes[LOCALE_STORAGE_KEY]?.newValue;
  if (areaName === 'local' && typeof next === 'string' && isLocale(next)) {
    for (const [id, key] of Object.entries(MENU_TITLES)) {
      void chrome.contextMenus.update(id, { title: dictionaries[next][key] }).catch(() => undefined);
    }
  }
});

const NOTHING = {
  urls: [],
  signs: [],
  stories: {},
  sites: [],
  phones: [],
  sender: null,
  code: null,
  isMessage: false,
};

/** What a click asks to check, or null when it is not one of ours. */
function chosen(info: chrome.contextMenus.OnClickData): Parameters<typeof parkPendingLinks>[0] | null {
  if (info.menuItemId === CHECK_SELECTION_MENU_ID) {
    const text = info.selectionText ?? '';
    const alone = readPhoneNumber(text);
    if (alone === null && qrContent(text) === 'transfer') {
      const code = text.trim();
      return { ...NOTHING, code: readTransfer(code) === null ? code.slice(0, 6) : code };
    }
    const links = alone === null ? findLinks(text) : [];
    const sender = links.length === 0 ? readSender(text) : null;
    const { signs, quotes } = readMessage(text);
    return {
      ...NOTHING,
      urls: sender === null || sender.isFreeMailbox ? links : [`https://${sender.domain}`],
      sender: sender?.domain ?? null,
      signs,
      stories: relatedScams(signs, quotes, text),
      sites: mentionedSites(text).map(({ id }) => id),
      isMessage: isMessage(text),
      phones: (alone === null ? findCostlyNumbers(text) : [alone]).map(({ number }) => number),
    };
  }
  return info.menuItemId === CHECK_LINK_MENU_ID && isScannableLink(info.linkUrl)
    ? {
        ...NOTHING,
        urls: [withoutNameBeforeHost(unwrapLink(info.linkUrl))],
        signs: linkSigns([info.linkUrl]),
        stories: relatedScams(linkSigns([info.linkUrl]), {}, ''),
      }
    : null;
}

chrome.contextMenus.onClicked.addListener((info) => {
  const choice = chosen(info);
  if (choice === null) {
    return;
  }
  // Start the hand-off first, then open the popup while still inside the click's
  // user gesture. The storage write is sent first, so it lands before the popup
  // has even loaded.
  const parked = parkPendingLinks(choice);
  const opened = openPopup();
  void Promise.allSettled([parked, opened]).then(([parkResult, openResult]) => {
    if (parkResult.status === 'fulfilled' && openResult.status === 'rejected') {
      void showPendingBadge();
    }
  });
});
