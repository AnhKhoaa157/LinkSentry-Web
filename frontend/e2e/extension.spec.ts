import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { chromium, expect, test, type BrowserContext, type Page } from '@playwright/test';

import { FakeApi } from './fakeApi.ts';
import { expectAccessible, OFFICIAL, SUSPICIOUS, watchForProblems } from './support.ts';

// One after the other: Vite refuses to build the extension twice at the same time.
test.describe.configure({ mode: 'default' });

let extension = '';
let context: BrowserContext;
let api: FakeApi;
let problems: string[];

test.beforeAll(() => {
  extension = mkdtempSync(join(tmpdir(), 'linksentry-extension-'));
  const build = ['vite', 'build', '--mode', 'extension', '--config', 'vite.extension.config.ts'];
  execFileSync('npx', [...build, '--outDir', extension, '--emptyOutDir'], { stdio: 'pipe' });
});

test.afterAll(() => {
  rmSync(extension, { recursive: true, force: true });
});

test.beforeEach(async () => {
  const executablePath = process.env.CHROMIUM_PATH;
  context = await chromium.launchPersistentContext('', {
    // Only the full browser runs extensions; the headless shell of the other tests cannot.
    ...(executablePath === undefined ? { channel: 'chromium' } : { executablePath }),
    args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`],
    locale: 'vi-VN',
    colorScheme: 'light',
    viewport: { width: 400, height: 600 },
  });
  api = new FakeApi();
  await api.attach(context);
  problems = watchForProblems(context);
});

test.afterEach(async () => {
  await context.close();
  expect(api.strangers, 'no host but the API may ever be contacted').toEqual([]);
  expect(problems).toEqual([]);
});

/** Chooses "check the links in the selected text", then opens the popup as the badge asks to. */
async function checkSelection(selectionText: string): Promise<Page> {
  const worker = context.serviceWorkers()[0] ?? (await context.waitForEvent('serviceworker'));
  await worker.evaluate(async (text) => {
    chrome.action.openPopup = () => Promise.reject(new Error('A test opens the popup in a tab.'));
    const parked = new Promise((resolve) => chrome.storage.session.onChanged.addListener(resolve));
    // `dispatch` is how Chrome itself raises an event; the public types leave it out.
    (chrome.contextMenus.onClicked as unknown as { dispatch: (info: object) => void }).dispatch({
      menuItemId: 'linksentry-check-selection',
      selectionText: text,
      editable: false,
    });
    await parked;
  }, selectionText);
  const popup = await context.newPage();
  await popup.goto(worker.url().replace('background.js', 'popup.html'));
  return popup;
}

test('checks the links in a selected text, and sends nothing else of it', async () => {
  const popup = await checkSelection(`Chào chị Lan, xem ${OFFICIAL} rồi xác minh tại ${SUSPICIOUS} nhé`);

  await expect(popup.getByText('Đang hiển thị các link trong đoạn bạn đã chọn.')).toBeVisible();
  const links = popup.getByRole('list', { name: 'Các link trong đoạn đã chọn' }).getByRole('listitem');
  await expect(links).toHaveCount(2);
  expect(api.postsTo('/scans/batch')).toEqual([{ urls: [OFFICIAL, SUSPICIOUS] }]);
  expect(JSON.stringify(api.posts)).not.toContain('Lan');
  await expectAccessible(popup);
});

test('points out the scam signs in a selected text without a link, and sends none of it', async () => {
  const popup = await checkSelection(
    'Tôi là cán bộ công an quận. Yêu cầu anh chuyển tiền vào số này, không được nói với ai trong gia đình.',
  );

  await expect(popup.locator('.popup-tab-status')).toContainText('nhưng đoạn này có vài điểm');
  await expect(popup.getByText('Đọc kỹ lại tin nhắn này')).toBeInViewport();
  await expect(popup.getByText('Người gửi xưng là công an, cán bộ hoặc nhân viên.')).toBeVisible();
  expect(JSON.stringify(api.posts)).not.toContain('gia đình');
  await expectAccessible(popup);
});

test('says when a selected text holds no link', async () => {
  const popup = await checkSelection('Chiều nay họp lúc 3 giờ');

  await expect(popup.locator('.popup-tab-status')).toContainText('Không thấy link nào');
  expect(api.postsTo('/scans')).toEqual([]);
  await expectAccessible(popup);
});
