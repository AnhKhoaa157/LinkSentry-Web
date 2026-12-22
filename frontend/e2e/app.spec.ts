import AxeBuilder from '@axe-core/playwright';
import { expect, test as base, type Page } from '@playwright/test';

import { FakeApi } from './fakeApi.ts';

const SUSPICIOUS = 'https://vietcombank.com.vn.xac-minh-tai-khoan.top/dang-nhap';
const OFFICIAL = 'https://vietcombank.com.vn/khuyen-mai';

const test = base.extend<{ api: FakeApi }>({
  api: [
    async ({ context, page }, use) => {
      const api = new FakeApi();
      await api.attach(context);
      const problems: string[] = [];
      page.on('pageerror', (error) => problems.push(error.message));
      page.on('console', (message) => {
        if (message.text().includes('Content Security Policy')) {
          problems.push(message.text());
        }
      });

      await use(api);

      expect(api.strangers, 'no host but the API may ever be contacted').toEqual([]);
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});

async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(({ id, nodes }) => ({ id, html: nodes.map((node) => node.html) }))).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThan(1);
}

async function submit(page: Page, text: string) {
  await page.getByLabel('URL cần phân tích', { exact: true }).fill(text);
  await page.getByRole('button', { name: 'Phân tích URL' }).click();
}

test('scans one link, and never opens it', async ({ page, api }) => {
  await page.goto('/');
  await expectAccessible(page);

  await submit(page, SUSPICIOUS);

  await expect(page.getByText('Kết quả phân tích').first()).toBeVisible();
  await expect(page.getByText('Tên thương hiệu nằm ngoài tên miền chính thức')).toBeVisible();
  await expect(page.locator(`a[href*="xac-minh-tai-khoan"]`)).toHaveCount(0);
  expect(api.postsTo('/scans')).toEqual([{ url: SUSPICIOUS }]);
  await expectAccessible(page);
});

test('finds the links in a whole message and sends only them', async ({ page, api }) => {
  await page.goto('/');

  await submit(page, `Vietcombank kính báo: xem ${OFFICIAL} rồi xác minh tại ${SUSPICIOUS} trước 17h.`);
  await expect(page.getByText('Tin bảo bạn đăng nhập, xác minh hoặc cập nhật qua link.')).toBeVisible();
  await page.getByRole('button', { name: 'Quét các URL' }).click();

  await expect(page.getByText(/Đã hoàn tất 2\/2/)).toBeVisible();
  expect(api.postsTo('/scans/batch')).toEqual([{ urls: [OFFICIAL, SUSPICIOUS] }]);
  await expectAccessible(page);
});

test('points out the signs of a message without a link, and sends nothing', async ({ page, api }) => {
  await page.goto('/');

  await submit(
    page,
    'Mẹ ơi con đổi số mới, mẹ chuyển khoản gấp cho con 5 triệu, đừng nói với ai trong nhà nhé',
  );

  await expect(page.getByText('Tin nói là người quen đổi số hoặc gặp chuyện gấp.')).toBeVisible();
  await expect(page.getByText('Tin đòi chuyển tiền, đặt cọc hoặc đóng phí.')).toBeVisible();
  await expectAccessible(page);
  expect(api.postsTo('/scans')).toEqual([]);
});

test('waits for a sleeping server, then scans by itself', async ({ page, api }) => {
  api.isAsleep = true;
  await page.goto('/');

  await submit(page, SUSPICIOUS);
  await expect(page.getByText('Link sẽ được quét ngay khi máy chủ sẵn sàng.')).toBeVisible();
  await expectAccessible(page);
  expect(api.posts).toEqual([]);

  api.isAsleep = false;
  await expect(page.getByText('Kết quả phân tích').first()).toBeVisible({ timeout: 15_000 });
  expect(api.postsTo('/scans')).toEqual([{ url: SUSPICIOUS }]);
});

test('answers in the chatbot, and keeps links out of it', async ({ page, api }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Mở khung chat trợ giúp' }).click();
  const question = page.getByLabel('Câu hỏi của bạn');

  await question.fill(`${SUSPICIOUS} có sao không?`);
  await question.press('Enter');
  await expect(page.locator('.chat-bubble[data-role="ASSISTANT"]')).toHaveCount(1);
  expect(api.postsTo('/chat')).toEqual([]);

  await question.fill('Điểm số nghĩa là gì?');
  await question.press('Enter');
  await expect(page.getByText('Điểm càng cao thì link càng có nhiều dấu hiệu đáng ngờ.')).toBeVisible();
  expect(api.postsTo('/chat')).toEqual([
    { messages: [{ role: 'USER', content: 'Điểm số nghĩa là gì?' }], result: null },
  ]);
  await expectAccessible(page);
});

test('scans a link shared from another app without putting it in the address', async ({ page, api }) => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);

  // What Android does when LinkSentry is chosen in the share sheet.
  await page.evaluate((text) => {
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = '/share-target';
    const field = document.createElement('input');
    field.name = 'text';
    field.value = text;
    form.append(field);
    document.body.append(form);
    form.submit();
  }, `Xem nè ${SUSPICIOUS}`);

  await expect(page.getByText('Kết quả phân tích').first()).toBeVisible();
  expect(api.postsTo('/scans')).toEqual([{ url: SUSPICIOUS }]);
  expect(page.url()).not.toContain('xac-minh');
});

test('leaves the keyboard focus on the button that was pressed', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('URL cần phân tích', { exact: true }).fill(SUSPICIOUS);
  const button = page.getByRole('button', { name: 'Phân tích URL' });

  await button.press('Enter');

  await expect(page.locator('.scan-result__score')).toBeVisible();
  await expect(button).toBeFocused();
});

test('leads from a risky result to what to do after a click', async ({ page }) => {
  await page.goto('/');
  await submit(page, SUSPICIOUS);

  await page.getByRole('link', { name: 'Đã lỡ bấm hoặc nhập thông tin?' }).click();

  await expect(page.getByRole('heading', { name: 'Lỡ bấm rồi thì làm gì?' })).toBeVisible();
  await expectAccessible(page);
  await page.getByRole('link', { name: 'Đã chuyển tiền' }).click();
  await expect(page.getByRole('heading', { name: 'Đã chuyển tiền' })).toBeInViewport();
});

test('gives chat apps a title and a picture for each page people share', async ({ request }) => {
  for (const [path, title] of [
    ['/', 'LinkSentry: link này có gì đáng ngờ?'],
    ['/help.html', 'Lỡ bấm rồi thì làm gì?'],
    ['/quiz.html', 'Link thật hay giả?'],
  ] as const) {
    const html = await (await request.get(path)).text();
    expect(html).toContain(`<meta property="og:title" content="${title}" />`);
    const image = /og:image" content="https:\/\/link-sentry-web\.vercel\.app(\/brand\/share-\w+\.jpg)"/.exec(
      html,
    );
    const response = await request.get(image?.[1] ?? '/missing');
    expect(response.headers()['content-type']).toBe('image/jpeg');
  }
});

test('explains the answers of the quiz', async ({ page, api }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Chơi thử' }).click();
  await expectAccessible(page);

  await page.getByRole('button', { name: 'Giả', exact: true }).click();

  await expect(page.getByText('Tên miền đã đăng ký:')).toBeVisible();
  await expectAccessible(page);
  expect(api.postsTo('/scans')).toEqual([]);
});
