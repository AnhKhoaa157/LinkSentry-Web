/**
 * Facebook, Google and other sites replace the links on their pages with one of their own that
 * leads on to the real address, such as `l.facebook.com/l.php?u=https%3A%2F%2Fvcb-xacthuc.top`.
 * A result for that link would only describe Facebook. The real address is written inside it, so
 * it is read from the text here; nothing is opened.
 */

/** Host and path of each such link, without "www.", and the parameters that may hold the address. */
const WRAPPERS: readonly [page: RegExp, ...parameters: string[]][] = [
  [/^(?:lm?\.|m\.)?(?:facebook|messenger)\.com\/(?:l\.php|flx\/warn\/)$/, 'u'],
  [/^l\.(?:instagram\.com|threads\.(?:net|com))\/$/, 'u'],
  [/^l\.wl\.co\/l$/, 'u'],
  [/^google\.(?:com?\.)?[a-z]{2,3}\/url$/, 'q', 'url'],
  [/^(?:google\.(?:com?\.)?[a-z]{2,3}|googleadservices\.com\/pagead)\/aclk$/, 'adurl'],
  [/^translate\.google\.(?:com?\.)?[a-z]{2,3}\/translate$/, 'u'],
  [/^youtube\.com\/redirect$/, 'q'],
  [/^tiktok\.com\/link\/v2$/, 'target'],
  [/^linkedin\.com\/(?:safety\/go|redir\/redirect)\/?$/, 'url'],
  [/^out\.reddit\.com\//, 'url'],
  [/^vk\.com\/away\.php$/, 'to'],
  [/^steamcommunity\.com\/linkfilter\/$/, 'u', 'url'],
  [/^t\.umblr\.com\/redirect$/, 'z'],
  [/^slack-redir\.net\/link$/, 'url'],
  [/^duckduckgo\.com\/l\/$/, 'uddg'],
  [/^[a-z\d]+\.safelinks\.protection\.outlook\.com\/$/, 'url'],
  [/^statics\.teams\.cdn\.office\.net\/evergreen-assets\/safelinks\/\d+\/atp-safelinks\.html$/, 'url'],
];

/** Google's fast copy of a page has the address in its path; "s/" stands for https. */
const FAST_COPY =
  /^(?:google\.(?:com?\.)?[a-z]{2,3}\/amp|[^/]+\.cdn\.ampproject\.org\/[a-z]{1,2})\/(s\/)?([^/]+\.[^/]+.*)$/;

/** A page translated by Google: "a.b-c.vn" is written as "a-b--c-vn" in front of this. */
const TRANSLATED_HOST = /^([a-z\d-]+)\.translate\.goog$/;

/** One wrapped link may hold another; a longer chain is not worth following. */
const MAX_LAYERS = 5;

/** The address a wrapped link leads to, or the link as it is. */
export function unwrapLink(link: string): string {
  let current = link;
  for (let layer = 0; layer < MAX_LAYERS; layer++) {
    const inner = innerLink(current);
    if (inner === null) {
      break;
    }
    current = inner;
  }
  return current;
}

function innerLink(link: string): string | null {
  if (!/^https?:\/\//i.test(link) || !URL.canParse(link)) {
    return null;
  }
  const { hostname, pathname, search, searchParams } = new URL(link);
  const page = hostname.replace(/^www\./, '') + pathname;
  const [, isHttps, copied] = FAST_COPY.exec(page) ?? [];
  if (copied !== undefined) {
    return (isHttps ? 'https://' : 'http://') + copied + search;
  }
  const translated = TRANSLATED_HOST.exec(hostname)?.[1];
  // A name with accents is written in a way that cannot be read back.
  if (translated !== undefined && !translated.includes('xn--')) {
    const host = translated.replace(/--|-/g, (dashes) => (dashes === '--' ? '-' : '.'));
    return (searchParams.get('_x_tr_sch') === 'http' ? 'http://' : 'https://') + host + pathname;
  }
  const parameters = WRAPPERS.find(([wrapper]) => wrapper.test(page))?.slice(1) as string[] | undefined;
  const addresses = new Set(
    parameters
      ?.flatMap((parameter) => searchParams.getAll(parameter))
      .map((value) => value.trim())
      .filter((value) => /^https?:\/\/[^\s/]/i.test(value)),
  );
  // With two addresses there is no telling which one opens, so neither may stand for the link.
  const [address = null] = addresses;
  return addresses.size === 1 ? address : null;
}
