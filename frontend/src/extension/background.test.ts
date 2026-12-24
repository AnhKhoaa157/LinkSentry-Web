import { afterEach, describe, expect, it, vi } from 'vitest';

const MENU_ID = 'linksentry-check-link';
const SELECTION_MENU_ID = 'linksentry-check-selection';
const LINK = 'https://login.example.com.security-check.invalid/account?token=query-sentinel';

type InstalledListener = () => void;
type ClickListener = (info: chrome.contextMenus.OnClickData) => void;
type ChangedListener = (changes: Record<string, { newValue?: unknown }>, areaName: string) => void;

function stubChrome(options: { openPopupFails?: boolean; storedLocale?: string } = {}) {
  const listeners: { installed?: InstalledListener; clicked?: ClickListener; changed?: ChangedListener } = {};
  const session = new Map<string, unknown>();
  const chromeStub = {
    runtime: {
      onInstalled: { addListener: vi.fn((listener: InstalledListener) => (listeners.installed = listener)) },
    },
    storage: {
      local: {
        get: vi.fn(async (key: string) => (options.storedLocale ? { [key]: options.storedLocale } : {})),
      },
      session: {
        set: vi.fn(async (items: Record<string, unknown>) => {
          for (const [key, value] of Object.entries(items)) {
            session.set(key, value);
          }
        }),
      },
      onChanged: { addListener: vi.fn((listener: ChangedListener) => (listeners.changed = listener)) },
    },
    contextMenus: {
      removeAll: vi.fn().mockResolvedValue(undefined),
      create: vi.fn(),
      update: vi.fn().mockResolvedValue(undefined),
      onClicked: { addListener: vi.fn((listener: ClickListener) => (listeners.clicked = listener)) },
    },
    action: {
      openPopup: options.openPopupFails
        ? vi.fn().mockRejectedValue(new Error('Cannot open the popup here'))
        : vi.fn().mockResolvedValue(undefined),
      setBadgeText: vi.fn().mockResolvedValue(undefined),
      setBadgeBackgroundColor: vi.fn().mockResolvedValue(undefined),
    },
  };
  vi.stubGlobal('chrome', chromeStub);
  return { chromeStub, listeners, session };
}

async function loadWorker() {
  vi.resetModules();
  await import('@/extension/background');
}

function click(listeners: { clicked?: ClickListener }, menuItemId: string, linkUrl: string) {
  listeners.clicked?.({ menuItemId, linkUrl, editable: false } as chrome.contextMenus.OnClickData);
}

function clickSelection(listeners: { clicked?: ClickListener }, selectionText: string) {
  listeners.clicked?.({
    menuItemId: SELECTION_MENU_ID,
    selectionText,
    editable: false,
  } as chrome.contextMenus.OnClickData);
}

describe('extension service worker', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('adds localized items for http(s) links and for selected text on install', async () => {
    const { chromeStub, listeners } = stubChrome({ storedLocale: 'vi' });
    await loadWorker();

    listeners.installed?.();

    await vi.waitFor(() => expect(chromeStub.contextMenus.create).toHaveBeenCalledTimes(2));
    expect(chromeStub.contextMenus.removeAll).toHaveBeenCalledOnce();
    expect(chromeStub.contextMenus.create).toHaveBeenCalledWith({
      id: MENU_ID,
      title: 'Kiểm tra link này bằng LinkSentry',
      contexts: ['link'],
      targetUrlPatterns: ['http://*/*', 'https://*/*'],
    });
    expect(chromeStub.contextMenus.create).toHaveBeenCalledWith({
      id: SELECTION_MENU_ID,
      title: 'Kiểm tra đoạn đã chọn bằng LinkSentry',
      contexts: ['selection'],
    });
  });

  it('retitles the items when the popup language changes, and ignores other storage changes', async () => {
    const { chromeStub, listeners } = stubChrome();
    await loadWorker();

    listeners.changed?.({ 'linksentry.locale': { newValue: 'en' } }, 'local');
    listeners.changed?.({ 'linksentry.locale': { newValue: 'en' } }, 'session');
    listeners.changed?.({ 'linksentry.theme': { newValue: 'dark' } }, 'local');

    expect(chromeStub.contextMenus.update.mock.calls).toEqual([
      [MENU_ID, { title: 'Check this link with LinkSentry' }],
      [SELECTION_MENU_ID, { title: 'Check the selected text with LinkSentry' }],
    ]);
  });

  it('parks the chosen link and opens the popup', async () => {
    const { chromeStub, listeners, session } = stubChrome();
    await loadWorker();

    click(listeners, MENU_ID, LINK);

    await vi.waitFor(() => expect(chromeStub.action.openPopup).toHaveBeenCalledOnce());
    await vi.waitFor(() =>
      expect(session.get('linksentry.pendingLinkScan')).toMatchObject({ urls: [LINK], signs: [] }),
    );
    expect(chromeStub.action.setBadgeText).not.toHaveBeenCalled();
  });

  it('parks the address inside a link that Facebook wrapped', async () => {
    const { listeners, session } = stubChrome();
    await loadWorker();

    click(listeners, MENU_ID, `https://l.facebook.com/l.php?u=${encodeURIComponent(LINK)}&h=AT0abc`);

    await vi.waitFor(() =>
      expect(session.get('linksentry.pendingLinkScan')).toMatchObject({ urls: [LINK], signs: [] }),
    );
  });

  it('parks the real address of a link with a name before its host, and says so', async () => {
    const { listeners, session } = stubChrome();
    await loadWorker();

    click(listeners, MENU_ID, LINK.replace('//', '//vietcombank.com.vn@'));

    await vi.waitFor(() =>
      expect(session.get('linksentry.pendingLinkScan')).toMatchObject({
        urls: [LINK],
        signs: ['nameBeforeHost'],
      }),
    );
  });

  it('parks only the links of a selected text and the names of its scam signs, not the text itself', async () => {
    const { chromeStub, listeners, session } = stubChrome();
    await loadWorker();

    clickSelection(
      listeners,
      'Chi Lan oi, the bi khoa. Vao vcb-rewards.com hoac https://vietcombank.com.vn/ho-tro nhe',
    );

    await vi.waitFor(() => expect(chromeStub.action.openPopup).toHaveBeenCalledOnce());
    await vi.waitFor(() =>
      expect(session.get('linksentry.pendingLinkScan')).toEqual({
        urls: ['https://vcb-rewards.com', 'https://vietcombank.com.vn/ho-tro'],
        signs: ['threat'],
        stories: { threat: 'bank' },
        sites: [],
        phones: [],
        sender: null,
        code: null,
        isMessage: true,
        expiresAt: expect.any(Number) as number,
      }),
    );
  });

  it('opens the popup for a selected text without a link too, so that it can say so', async () => {
    const { chromeStub, listeners, session } = stubChrome();
    await loadWorker();

    clickSelection(listeners, 'Hen gap chi luc 8h');

    await vi.waitFor(() => expect(chromeStub.action.openPopup).toHaveBeenCalledOnce());
    await vi.waitFor(() =>
      expect(session.get('linksentry.pendingLinkScan')).toMatchObject({ urls: [], signs: [] }),
    );
  });

  it('parks the signs of a selected message that holds no link', async () => {
    const { listeners, session } = stubChrome();
    await loadWorker();

    clickSelection(listeners, 'Toi la can bo cong an. Vui long chuyen tien vao so nay va khong noi voi ai.');

    await vi.waitFor(() =>
      expect(session.get('linksentry.pendingLinkScan')).toMatchObject({
        urls: [],
        signs: ['pay', 'hide', 'official'],
      }),
    );
  });

  it.each([
    ['0912 345 678', ['0912345678']],
    ['Goi ngay +855 12 345 678 hoac 0912 345 678', ['+85512345678']],
  ])('parks the numbers worth a word in "%s"', async (text, phones) => {
    const { listeners, session } = stubChrome();
    await loadWorker();

    clickSelection(listeners, text);

    await vi.waitFor(() =>
      expect(session.get('linksentry.pendingLinkScan')).toMatchObject({ urls: [], phones }),
    );
  });

  const TRANSFER =
    '00020101021238570010A00000072701270006970436011300110012345670208QRIBFTTA5303704540715000005802VN62180814Tien coc phong63041BC2';

  it.each([
    [
      'Tu: Vietcombank <lan.nguyen@vcb-xt.top>',
      { urls: ['https://vcb-xt.top'], sender: 'vcb-xt.top', code: null },
    ],
    [
      'mailto:lan.nguyen@vcb-xt.top?subject=x',
      { urls: ['https://vcb-xt.top'], sender: 'vcb-xt.top', code: null },
    ],
    [
      'From: Bank <a@vcb-xt.top>\nTo: lan.nguyen@gmail.com',
      { urls: ['https://vcb-xt.top'], sender: 'vcb-xt.top', code: null },
    ],
    ['lan.nguyen@gmail.com', { urls: [], sender: 'gmail.com', code: null }],
    [` ${TRANSFER} `, { urls: [], sender: null, code: TRANSFER }],
    ['00020101021226280010shop.example.vn 1900 1234', { urls: [], sender: null, code: '000201' }],
  ])('parks what is needed of "%s"', async (text, parked) => {
    const { listeners, session } = stubChrome();
    await loadWorker();

    clickSelection(listeners, text);

    await vi.waitFor(() =>
      expect(session.get('linksentry.pendingLinkScan')).toMatchObject({ ...parked, signs: [], phones: [] }),
    );
    expect(JSON.stringify([...session])).not.toContain('lan.nguyen');
  });

  it('falls back to a toolbar badge when the popup cannot open by itself', async () => {
    const { chromeStub, listeners, session } = stubChrome({ openPopupFails: true });
    await loadWorker();

    click(listeners, MENU_ID, LINK);

    await vi.waitFor(() => expect(chromeStub.action.setBadgeText).toHaveBeenCalledWith({ text: '1' }));
    expect(session.get('linksentry.pendingLinkScan')).toMatchObject({ urls: [LINK] });
  });

  it('ignores other menu items and links that are not http(s)', async () => {
    const { chromeStub, listeners, session } = stubChrome();
    await loadWorker();

    click(listeners, 'some-other-item', LINK);
    click(listeners, MENU_ID, 'javascript:alert(1)');
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(session.size).toBe(0);
    expect(chromeStub.action.openPopup).not.toHaveBeenCalled();
  });

  it('never writes the link to the console', async () => {
    const spies = (['log', 'info', 'warn', 'error', 'debug'] as const).map((method) =>
      vi.spyOn(console, method),
    );
    const { chromeStub, listeners } = stubChrome({ openPopupFails: true });
    await loadWorker();

    click(listeners, MENU_ID, LINK);
    await vi.waitFor(() => expect(chromeStub.action.setBadgeText).toHaveBeenCalled());

    for (const spy of spies) {
      for (const call of spy.mock.calls) {
        expect(call.map(String).join(' ')).not.toContain('query-sentinel');
      }
    }
  });
});
