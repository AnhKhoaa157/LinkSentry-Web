/**
 * A link may carry a user name before its host, set apart by "@". Hardly any site uses it, but it
 * makes `https://vietcombank.com.vn@evil.top` look like a bank, while it opens evil.top.
 *
 * The name can also hold a password, so it stays on the device: only the address after it is sent.
 */

/** Browsers end the host at any of these and count from the last "@" before that. */
const NAME_BEFORE_HOST = /^(https?:\/\/)[^/\\?#]*@/i;

export function hasNameBeforeHost(link: string): boolean {
  return NAME_BEFORE_HOST.test(link);
}

export function withoutNameBeforeHost(link: string): string {
  return link.replace(NAME_BEFORE_HOST, '$1');
}
