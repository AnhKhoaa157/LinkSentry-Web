/**
 * Service-worker side of the Web Share Target ("Share → LinkSentry" on Android).
 *
 * The manifest sends a share as a POST to SHARE_TARGET_PATH, so the shared text
 * or picture travels in the request body rather than a query string. The service
 * worker answers that POST itself: the request never reaches Vercel, so what was
 * shared never leaves the phone this way. It is held in memory only, for at most a
 * minute, until the page asks for it over a MessageChannel and reads it. It is never put in a URL, so it never reaches browser history either.
 *
 * Imported only by serviceWorker.ts. It must stay free of imports, so that the
 * service-worker bundle is a single self-contained file.
 */
export const SHARE_TARGET_PATH = '/share-target';
/** Where the share navigation lands. The marker carries no data. */
export const SHARED_LAUNCH_PATH = '/?shared=1';
export const TAKE_SHARED_LINK = 'linksentry/take-shared-link';
export const SHARED_LINK_TTL_MS = 60_000;

export interface Share {
  readonly texts: readonly string[];
  /** A shared picture, such as a screenshot of a message. */
  readonly image: Blob | null;
}

const NOTHING: Share = { texts: [], image: null };

export interface ShareInbox {
  put(share: Share): void;
  /** Returns the held share once. It is empty if there is none or it expired. */
  take(): Share;
}

/** Holds at most one share, in memory, until the page takes them or they expire. */
export function createShareInbox(now: () => number = Date.now): ShareInbox {
  let pending: { share: Share; expiresAt: number } | null = null;
  return {
    put(share) {
      pending = { share, expiresAt: now() + SHARED_LINK_TTL_MS };
    },
    take() {
      const entry = pending;
      pending = null;
      return entry !== null && entry.expiresAt >= now() ? entry.share : NOTHING;
    },
  };
}

/**
 * Answers the share-target POST: keeps what was shared, in the order the page
 * should look for a link, and redirects the navigation into the app. Many Android
 * apps put the link in the text field, often inside a message.
 */
export async function handleShareRequest(request: Request, inbox: ShareInbox): Promise<Response> {
  try {
    const form = await request.formData();
    const fields = [form.get('url'), form.get('text'), form.get('title')];
    const image = form.get('image');
    inbox.put({
      texts: fields.filter((field) => typeof field === 'string'),
      image: image instanceof Blob && image.size > 0 ? image : null,
    });
  } catch {
    // A malformed body is treated like an empty share.
  }
  return Response.redirect(new URL(SHARED_LAUNCH_PATH, request.url).href, 303);
}
