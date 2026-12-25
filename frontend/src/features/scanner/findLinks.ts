/**
 * Finds the web links in pasted or shared text, such as a whole SMS.
 *
 * It runs in the browser, so the rest of the message never leaves the device. Scam messages
 * often leave out the scheme ("truy cap vcb-xacthuc.top"), so a bare domain counts as a link
 * too, read as https. Vietnamese SMS text is often typed without a space after a full stop
 * ("bi khoa.De mo khoa"), so inside a message a bare domain needs a well-known ending or
 * another sign of a link.
 *
 * A link's host is never cut short, because the result must not look better than the link does.
 */

import { withoutNameBeforeHost } from '@/features/scanner/nameBeforeHost';
import { unwrapLink } from '@/features/scanner/unwrapLink';

/** Endings that hardly ever begin a sentence. */
const PLAIN_ENDINGS = new Set('com net org vn info biz edu gov xyz icu cyou sbs cfd cc'.split(' '));

/** Popular endings that are also words, so a capitalized one after a full stop may begin a sentence. */
const WORD_ENDINGS = new Set(
  (
    'top vip club online site shop store live click link buzz life world fun pro app dev asia ink work ' +
    'space website tech win bid loan loans today bond lat monster quest rest mobi one cloud digital ' +
    'support help services center lol bet game games casino date men fit pics beauty hair skin homes ' +
    'autos boats mom zone news page host email network company agency group finance money credit cash ' +
    'gift gifts promo sale deals market social chat team media video stream download review party trade ' +
    'webcam science racing run ltd wiki press blog city tokyo xin'
  ).split(' '),
);

/** Files that messages mention by name. */
const FILE_ENDINGS = new Set('pdf doc docx xls xlsx jpg jpeg png apk exe rar txt mp4 html js'.split(' '));

/**
 * A full stop right before the next sentence: before a common opening word, or a word with a
 * Vietnamese accent. No domain ends in one of these, so nothing is cut off a real host. Text that
 * runs on to an "@" may be the user name of a longer link, so it stays whole.
 */
const NEXT_SENTENCE =
  /\.(?=(?:quy|neu|vui|lien|lh|hotline|khong|tran|luu|hay|truy|goi|soan|chi|han|sau|ban|vao|nhan|dang|dung|tong|kinh|thoi|lam|[a-z]*[àáâãèéêìíòóôõùúýăđĩũơưạ-ỹ][a-zàáâãèéêìíòóôõùúýăđĩũơưạ-ỹ]*)(?:\s|$|[,:;!)](?![^\s/?#]{0,2000}@)))/giu;

/** Punctuation of the sentence around a link. */
const TRAILING_PUNCTUATION = /(?<![.,;:!?)\]}…*])[.,;:!?)\]}…*]+$/;

/** Browsers read these as full stops inside a host. */
const OTHER_FULL_STOPS = /[。．｡․]/g;

/**
 * How people write a link in a warning so that no app opens it: "hxxps://vcb-xacthuc[.]top". The
 * picture of a result here writes domains that way too. Scammers write "vcb-xacthuc(chấm)top" to get
 * past a filter.
 */
const DISABLED_SCHEME = /\bh(?:xxp(s?)(?:\[:\]|:)|ttp(s?)\[:\])\/\//gi;
/** Other marks in place of the full stop: "vcb-xacthuc•com", and a comma after a name with a hyphen. */
const SWAPPED_FULL_STOP =
  /(?:(?<=(?<![\p{L}\p{N}])[a-z\d-]{4,63})[•·∙‧]|(?<=[a-z\d]-[a-z\d]{2,40}),)(?=(?:com|net|org|vn|top|xyz)(?![\p{L}\p{N}-]))/giu;

/**
 * How people write a link to get it past a filter: "vcb-xacthuc .top", "vietcombank chấm com". The
 * name has to look like one, because a sentence may have a space before its full stop too.
 */
const COMMON_ENDING =
  '(?:com|net|org|vn|info|top|xyz|vip|club|online|site|shop|store|icu|cc|live|life|app|link|click)';
const DISTINCT_NAME = '(?:(?=[a-z-]*\\d|[a-z\\d]+-)(?=[\\d-]*[a-z])[a-z\\d-]{3,63}|[a-z]{8,63})';
const IN_BRACKETS = '(?:\\[(?:\\.|dot|ch[ấa]m)\\]|\\((?:\\.|dot|ch[ấa]m)\\)|\\{(?:\\.|dot|ch[ấa]m)\\})';
const DISABLED_FULL_STOP = new RegExp(
  `(?<=[\\p{L}\\p{N}])(?:${IN_BRACKETS}(?=[\\p{L}\\p{N}])| ?${IN_BRACKETS} ?(?=${COMMON_ENDING}(?![\\p{L}\\p{N}])))`,
  'giu',
);
const SPACED_LINK = new RegExp(
  `(?<![\\p{L}\\p{N}.@/-])(?:${DISTINCT_NAME}(?: \\. ?${COMMON_ENDING}| (?:ch[ấa]m|dot) ${COMMON_ENDING}){1,2}|` +
    `[a-z\\d-]{3,63}(?: chấm (?:com|net|org|vn)){1,2})(?![\\p{L}\\p{N}])`,
  'giu',
);
/** An address without a name, which is only taken for one with a path behind it. */
const BARE_IP = /(?<![\w./@:-])(?:\d{1,3}\.){3}\d{1,3}(?=(?::\d{2,5})?\/[a-z])/gi;
/** Browsers read a backslash in the address as a slash. */
const BACKSLASHED = /\bhttps?:\\{1,2}[^\s?#]+/gi;
/** Two links copied without a space between them. A link inside another one follows a sign such as "=". */
const GLUED_LINK = /(?<=[\p{L}\p{N}])(?=https?:\/\/)/giu;
const LINK_WITH_PATH = /https?:\/\/[^\s/]{1,253}\/\S+/gi;
/** Letters of a decorative font, which browsers read as plain ones. */
const DECORATIVE = /[\u{1d400}-\u{1d7ff}]+/gu;

/** Characters with no width. Browsers skip them, so they must not split a host here either. */
const INVISIBLE = /\p{Default_Ignorable_Code_Point}/gu;

/**
 * A domain with an optional scheme, name before "@", port, path and query; or anything else after
 * a scheme, such as an IP address. A link ends at a space, a quote or the next link in a list.
 */
const LINK =
  /(?<![\p{L}\p{M}\p{N}]|%(?=[\da-f]{2}))(?<scheme>https?:\/\/)?(?<user>[^\s@/<>"`“”‘’«»]{1,64}@)?(?<name>(?:[\p{L}\p{N}](?:[\p{L}\p{M}\p{N}_-]{0,61}[\p{L}\p{M}\p{N}])?\.){1,40})(?<ending>xn--[a-z\d-]{1,59}|[a-z]{2,24})(?![\p{L}\p{M}\p{N}@%_-])(?<rest>(?::\d{2,5})?(?:[/?#](?:(?![,;|()[\]{}]{1,9}https?:\/\/)[^\s<>"'`“”‘’«»])*)?)|(?<other>https?:\/\/(?:(?![,;|()[\]{}]{1,9}https?:\/\/)[^\s<>"'`“”‘’«»])+)/giu;

/** Everything before the path, with the user name, host and port. */
const HOST_PART = /^(?:https?:\/\/)?([^/\\?#]*)/i;

/** What is left of a host after the part that was found: more labels, or characters that may hide one. */
const MORE_HOST = /%[\da-f]{2}|^\.[^.]*\p{L}|(?<!\.)\.(?:xn--[a-z\d-]+|\p{L}[\p{L}\p{M}]+)\.?$/iu;

/** The server refuses longer links. */
const MAX_LINK_LENGTH = 2048;

interface FoundLink {
  link: string;
  start: number;
  /** A bare domain without a path, which may only name a site. */
  isSiteName: boolean;
}

/**
 * Each distinct link in {@link text}, in order. Text that is one full link is returned as it is. A
 * link wrapped by a site such as Facebook gives the address inside it, see `unwrapLink.ts`, and a
 * name before the host is left out, see `nameBeforeHost.ts`.
 */
export function findLinks(text: string): string[] {
  return [...new Set(findWrittenLinks(text).map((link) => withoutNameBeforeHost(unwrapLink(link))))];
}

/** The text as links are looked for in it, so without the tricks that hide one. */
export function readableText(text: string): string {
  return enabled(text)
    .normalize('NFC')
    .replace(INVISIBLE, '')
    .replace(OTHER_FULL_STOPS, '.')
    .replace(NEXT_SENTENCE, '. ');
}

/** The links as {@link readableText} spells them, except for the scheme added to a bare domain. */
export function findWrittenLinks(text: string): string[] {
  const trimmed = enabled(text.trim());
  if (/^https?:\/\/\S+$/i.test(trimmed)) {
    return [trimmed];
  }

  // Lines without a space inside are a list, where each may be a bare domain with any ending.
  const isMessage = /[^\S\r\n]/.test(trimmed);
  const found = readableText(trimmed)
    .split(/\s+/)
    .flatMap((run) => keepRealHosts(run, linksIn(run, isMessage)));

  // "vnexpress.net: ... https://vnexpress.net/a" holds one link and the name of its site.
  const linkedHosts = new Set(found.filter((item) => !item.isSiteName).map((item) => hostOf(item.link)));
  const links = found.filter((item) => !item.isSiteName || !linkedHosts.has(hostOf(item.link)));
  return links.map((item) => item.link);
}

function enabled(text: string): string {
  return text
    .replace(DECORATIVE, (letters) => letters.normalize('NFKC'))
    .replace(DISABLED_SCHEME, 'http$1$2://')
    .replace(DISABLED_FULL_STOP, '.')
    .replace(SWAPPED_FULL_STOP, '.')
    .replace(SPACED_LINK, (written) => (isSentenceEnd(written) ? written : joined(written)))
    .replace(BACKSLASHED, (link) => link.replaceAll('\\', '/').replace(/^(https?:)\/+/i, '$1//'))
    .replace(LINK_WITH_PATH, (link) => link.replace(GLUED_LINK, ' '))
    .replace(BARE_IP, 'http://$&');
}

function joined(written: string): string {
  return written.replace(/ (?:\. ?|ch[ấa]m |dot )/giu, '.');
}

/**
 * Tells "ở kho-2 . shop mở" from "vcb-xacthuc . top": with a space on both sides, an ending that is
 * also a word needs a long name with a hyphen before it.
 */
function isSentenceEnd(written: string): boolean {
  const [name = '', ending] = written.split(' . ');
  if (ending === undefined || /^(?:com|net|org|vn|xyz|icu)(?![a-z])/i.test(ending)) {
    return false;
  }
  return /^[A-Z]/.test(ending) || !/^(?=.{8})[a-z\d]+-[a-z\d-]+$/i.test(name);
}

/** The links in {@link run}, a piece of text without spaces. */
function linksIn(run: string, isMessage: boolean): FoundLink[] {
  const found: FoundLink[] = [];
  LINK.lastIndex = 0;
  for (let match = LINK.exec(run); match !== null; match = LINK.exec(run)) {
    const { other, scheme = '', user = '', name = '', ending = '', rest = '' } = match.groups ?? {};
    const start = match.index;
    if (other !== undefined) {
      const link = other.replace(TRAILING_PUNCTUATION, '');
      if (link.length > 'https://'.length) {
        found.push({ link, start, isSiteName: false });
      }
      continue;
    }
    const path = rest.replace(TRAILING_PUNCTUATION, '');
    // A link to write to an address may go on with a subject.
    const isEmail = user !== '' && (path === '' || (scheme === '' && /^mailto:/i.test(user)));
    const isOtherText = isMessage
      ? !looksLikeDomain(name, ending, path !== '')
      : path === '' && FILE_ENDINGS.has(ending.toLowerCase());
    if (scheme === '' && (isEmail || isOtherText)) {
      // Not a link, but what follows it may still hold a full one.
      LINK.lastIndex -= rest.length;
      continue;
    }
    const link = (scheme || 'https://') + user + name + ending + path;
    found.push({ link, start, isSiteName: scheme === '' && path === '' });
  }
  return found;
}

/**
 * Replaces a link by all the text from its start when a browser would read another host there than
 * the ones in {@link found}, as in "vietcombank.com.vn'@x@evil.top".
 */
function keepRealHosts(run: string, found: FoundLink[]): FoundLink[] {
  return found.map((item, index) => {
    const whole = run.slice(item.start, item.start + MAX_LINK_LENGTH).replace(TRAILING_PUNCTUATION, '');
    const hostEnd = item.start + (HOST_PART.exec(whole)?.[0].length ?? 0);
    let last = index;
    while ((found[last + 1]?.start ?? hostEnd) < hostEnd) {
      last++;
    }
    const host = hostOf(whole);
    const shown = hostOf((found[last] ?? item).link);
    const at = host.lastIndexOf(shown);
    const isRealHost =
      at >= 0 &&
      !/[\p{L}\p{M}\p{N}_-]$/u.test(host.slice(0, at)) &&
      !MORE_HOST.test(host.slice(at + shown.length));
    return isRealHost
      ? item
      : { ...item, link: /^https?:/i.test(whole) ? whole : 'https://' + whole, isSiteName: false };
  });
}

/**
 * Tells "vcb-xacthuc.top" from "khoa.De", "TP.HCM" and "hoadon-12.pdf". When in doubt it is a link:
 * an extra one is easy to spot, while a missed one could be the one that matters.
 */
function looksLikeDomain(name: string, ending: string, hasPath: boolean): boolean {
  const lower = ending.toLowerCase();
  if (PLAIN_ENDINGS.has(lower) || /^www\.|\.(?:com|net|org|vn)\.$/i.test(name)) {
    return true;
  }
  const beginsSentence = /[\p{Ll}\p{N}]\.$/u.test(name) && /^[A-Z][a-z]+$/.test(ending);
  const label = name.slice(0, -1).split('.').pop() ?? '';
  // A hyphen or digit inside a name, but not an amount such as "50k" or a date such as "8-3".
  const isDistinct = /\p{L}[\p{L}\p{N}]*[\d-]|-\p{L}/u.test(label);
  if (WORD_ENDINGS.has(lower)) {
    return hasPath || isDistinct || !beginsSentence;
  }
  if (FILE_ENDINGS.has(lower)) {
    return false;
  }
  // Other endings double as Vietnamese syllables (de, no, co, la) and abbreviations (TP.HCM/HN).
  return hasPath ? ending === lower || label.length > 3 : isDistinct && !beginsSentence;
}

/** The host as a browser reads it: what comes before the path, without a user name and port. */
function hostOf(link: string): string {
  const hostPart = HOST_PART.exec(link)?.[1] ?? '';
  return hostPart
    .slice(hostPart.lastIndexOf('@') + 1)
    .replace(/:\d*$/, '')
    .replace(/^www\./i, '')
    .toLowerCase();
}
