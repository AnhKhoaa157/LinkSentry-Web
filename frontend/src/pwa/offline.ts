/**
 * Lets the app open without a network, for what it does on the device: the signs in a message, the
 * help page, the usual scams.
 *
 * The network always comes first, so an online visitor never sees an old version. Only the app's own
 * files are kept, and the page under one fixed name: neither the address that was opened nor
 * anything a visitor typed is stored.
 */

export const OFFLINE_CACHE = 'linksentry-offline';
const PAGE = '/';

/** About two versions of the app. The oldest go first. */
const MAX_FILES = 50;

/** Reading text in a picture takes megabytes, which nobody asked to keep. */
const TOO_LARGE = /tesseract|traineddata|worker/;

/** A file the app needs to start or to show one of its pages. */
function isAppFile(path: string): boolean {
  return (/^\/(?:assets|brand)\//.test(path) && !TOO_LARGE.test(path)) || path === '/theme-init.js';
}

const isPage = (response: Response) =>
  response.ok && (response.headers.get('content-type') ?? '').includes('text/html');

/** A host may answer a file that is gone with the page itself. */
const isWanted = (name: string, response: Response) => response.ok && isPage(response) === (name === PAGE);

/** Whether {@link respond} should answer the request; every other one is left to the browser. */
export function isKeptOffline(request: Request, origin: string): boolean {
  const url = new URL(request.url);
  return (
    request.method === 'GET' &&
    url.origin === origin &&
    (request.mode === 'navigate' || isAppFile(url.pathname))
  );
}

/**
 * Answers from the network. What was kept is for when the network cannot be reached, or when it
 * does not have the file: a newer version went live since the page was opened.
 */
export async function respond(
  request: Request,
  waitUntil: (work: Promise<unknown>) => void,
): Promise<Response> {
  const name = request.mode === 'navigate' ? PAGE : new URL(request.url).pathname;
  const kept = async () => (await caches.open(OFFLINE_CACHE)).match(name);
  let response: Response;
  try {
    response = await fetch(request);
  } catch (error) {
    const copy = await kept();
    if (copy === undefined) {
      throw error;
    }
    return copy;
  }
  if (isWanted(name, response)) {
    waitUntil(keep(name, response.clone()).catch(() => undefined));
    return response;
  }
  // The answer of the network for a page always counts, also when it is an error.
  return name === PAGE ? response : ((await kept().catch(() => undefined)) ?? response);
}

/** Keeps the page and the files it starts with, which were loaded before the worker was there. */
export async function keepStart(): Promise<void> {
  const page = await fetch(PAGE);
  if (!isPage(page)) {
    return;
  }
  const html = await page.clone().text();
  await keep(PAGE, page);
  const files = [...html.matchAll(/(?:src|href)="(\/[^"]+)"/g)].map((match) => match[1] ?? '');
  await Promise.all(files.filter(isAppFile).map(async (file) => keep(file, await fetch(file))));
}

async function keep(name: string, response: Response): Promise<void> {
  if (!isWanted(name, response)) {
    return;
  }
  const cache = await caches.open(OFFLINE_CACHE);
  // The name of a file in assets/ changes with its content.
  if (name.startsWith('/assets/') && (await cache.match(name)) !== undefined) {
    return;
  }
  // A response remembers its address, which may name a scan, so the page is kept as a new one.
  await cache.put(
    name,
    name === PAGE ? new Response(await response.blob(), { headers: response.headers }) : response,
  );
  const files = (await cache.keys()).filter(({ url }) => new URL(url).pathname !== PAGE);
  await Promise.all(files.slice(0, -MAX_FILES).map((file) => cache.delete(file)));
}
