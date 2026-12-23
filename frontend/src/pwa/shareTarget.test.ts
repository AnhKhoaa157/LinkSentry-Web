import { describe, expect, it } from 'vitest';

import {
  createShareInbox,
  handleShareRequest,
  SHARED_LINK_TTL_MS,
  SHARED_LAUNCH_PATH,
} from '@/pwa/shareTarget';

const LINK = 'https://login.vietcombank.com.vn.evil-domain.xyz/account?token=query-sentinel';

function sharePost(fields: Record<string, string>): Request {
  return new Request('https://link-sentry-web.vercel.app/share-target', {
    method: 'POST',
    body: new URLSearchParams(fields),
  });
}

describe('share inbox', () => {
  it('hands the shared texts over exactly once', () => {
    const inbox = createShareInbox(() => 1_000);
    inbox.put({ texts: [LINK], image: null });

    expect(inbox.take().texts).toEqual([LINK]);
    expect(inbox.take()).toEqual({ texts: [], image: null });
  });

  it('drops what the page did not take within the time limit', () => {
    let now = 1_000;
    const inbox = createShareInbox(() => now);
    inbox.put({ texts: [LINK], image: null });

    now += SHARED_LINK_TTL_MS + 1;
    expect(inbox.take()).toEqual({ texts: [], image: null });
  });
});

describe('handleShareRequest', () => {
  it('keeps the shared texts and redirects into the app without them in the URL', async () => {
    const inbox = createShareInbox();

    const response = await handleShareRequest(sharePost({ title: 'Chat', text: `Xem nè ${LINK}` }), inbox);

    expect(response.status).toBe(303);
    expect(response.headers.get('Location')).toBe(`https://link-sentry-web.vercel.app${SHARED_LAUNCH_PATH}`);
    expect(response.headers.get('Location')).not.toContain('evil-domain');
    // The link comes before the title, which can name another site.
    expect(inbox.take().texts).toEqual([`Xem nè ${LINK}`, 'Chat']);
  });

  it('keeps a shared picture', async () => {
    const inbox = createShareInbox();
    const image = new Blob(['picture'], { type: 'image/png' });
    // jsdom's form data and the platform's request do not work together.
    const request = {
      url: 'https://link-sentry-web.vercel.app/share-target',
      formData: () => Promise.resolve(new Map<string, unknown>([['image', image]])),
    } as unknown as Request;

    await handleShareRequest(request, inbox);

    expect(inbox.take()).toEqual({ texts: [], image });
  });

  it('still lands in the app when the body is malformed', async () => {
    const malformed = createShareInbox();
    const garbled = await handleShareRequest(
      new Request('https://link-sentry-web.vercel.app/share-target', {
        method: 'POST',
        headers: { 'Content-Type': 'multipart/form-data; boundary=missing' },
        body: 'not multipart',
      }),
      malformed,
    );
    expect(garbled.status).toBe(303);
    expect(malformed.take().texts).toEqual([]);
  });
});
