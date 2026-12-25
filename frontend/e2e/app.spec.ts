import { expect, type BrowserContext, type Locator, type Page } from '@playwright/test';
import encodeQR from 'qr';

import { expectAccessible, OFFICIAL, SUSPICIOUS, test } from './support.ts';

async function submit(page: Page, text: string) {
  await page.getByLabel('Link, tin nhắn hoặc số điện thoại', { exact: true }).fill(text);
  await page.getByRole('button', { name: 'Kiểm tra', exact: true }).click();
}

test('scans one link, and never opens it', async ({ page, api }) => {
  await page.goto('/');
  await expectAccessible(page);

  await submit(page, SUSPICIOUS);

  await expect(page.getByRole('heading', { name: 'Nên làm gì tiếp?' })).toBeVisible();
  await expect(page.getByText('Tên thương hiệu nằm ngoài tên miền chính thức')).toBeVisible();
  await expect(page.locator(`a[href*="xac-minh-tai-khoan"]`)).toHaveCount(0);
  expect(api.postsTo('/scans')).toEqual([{ url: SUSPICIOUS }]);
  await expectAccessible(page);
});

test('checks the real address after a name that hides it, and warns about the name', async ({
  page,
  api,
}) => {
  await page.goto('/');
  await submit(page, SUSPICIOUS.replace('//', '//vietcombank.com.vn@'));

  await expect(page.getByRole('heading', { name: 'Nên làm gì tiếp?' })).toBeVisible();
  await expect(page.getByText('Link có tên đứng trước dấu @ để trông giống trang khác.')).toBeInViewport();
  expect(api.postsTo('/scans')).toEqual([{ url: SUSPICIOUS }]);
  await expectAccessible(page);
});

test('gives the real address and hotline of the bank that a message names', async ({ page, api }) => {
  await page.goto('/');
  await submit(page, `Agribank thông báo thẻ bị khóa, xác minh trong 24h tại ${SUSPICIOUS}`);

  await expect(page.getByRole('heading', { name: 'Nên làm gì tiếp?' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Muốn hỏi lại nơi được nhắc tên?' })).toBeVisible();
  await expect(page.getByRole('link', { name: '1900 55 88 18' })).toHaveAttribute('href', 'tel:1900558818');
  expect(api.postsTo('/scans')).toEqual([{ url: SUSPICIOUS }]);
  await expectAccessible(page);
});

test('fits the smallest phones, with the score clear of the menu', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  await submit(page, SUSPICIOUS);

  const score = page.getByRole('heading', { name: /^70/ });
  const top = async () =>
    (await score.boundingBox())!.y - (await page.getByRole('banner').boundingBox())!.height;
  await expect.poll(top).toBeGreaterThan(0);
  await expect.poll(top).toBeLessThan(200);
  expect((await page.getByRole('banner').boundingBox())!.height).toBeLessThan(120);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('needs no scrolling sideways when a phone enlarges every page', async ({ page }) => {
  // What a phone of 390 pixels has left at 200 percent.
  await page.setViewportSize({ width: 195, height: 640 });
  for (const path of ['/help', '/call', '/pay', '/prepare', '/scams', '/official', '/quiz', '/tips', '/']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBe(195);
  }
  await submit(page, `Tài khoản bị khóa, chuyển tiền ngay ${SUSPICIOUS}`);
  await expect(page.getByRole('heading', { name: /^70/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(195);
});

test('keeps the chat button off the footer links of a short page', async ({ page }) => {
  for (const width of [320, 412, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/no-such-page');
    const button = await page.getByRole('button', { name: 'Mở khung chat trợ giúp' }).boundingBox();
    const link = await page.getByRole('contentinfo').getByRole('link', { name: 'Quản trị' }).boundingBox();
    const isClear = link!.x + link!.width <= button!.x || link!.y + link!.height <= button!.y;
    expect(isClear, `at ${width} px`).toBe(true);
  }
});

test('keeps the chat button out of the text while a phone scrolls down', async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 700 });
  await page.goto('/methodology');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const launcher = page.getByRole('button', { name: 'Mở khung chat trợ giúp' });
  await expect(launcher).toBeInViewport();

  await page.mouse.wheel(0, 600);
  await expect(launcher).not.toBeInViewport();
  await page.mouse.wheel(0, -100);
  await expect(launcher).toBeInViewport();
});

test('finds the links in a whole message and sends only them', async ({ page, api }) => {
  await page.goto('/');

  await submit(page, `Vietcombank kính báo: xem ${OFFICIAL} rồi xác minh tại ${SUSPICIOUS} trước 17h.`);
  await expect(page.getByRole('button', { name: 'Kiểm tra 2 link' })).toBeInViewport({ ratio: 1 });
  await expect(page.getByText('Tin bảo bạn đăng nhập, xác minh, cập nhật hoặc hủy qua link.')).toBeVisible();
  await page.getByRole('button', { name: 'Kiểm tra 2 link' }).click();

  await expect(page.getByText('Đã kiểm tra 2/2 link.')).toBeVisible();
  expect(api.postsTo('/scans/batch')).toEqual([{ urls: [OFFICIAL, SUSPICIOUS] }]);
  await page.getByText('Xem 1 dấu hiệu').click();
  await expect(page.getByText('Tên thương hiệu nằm ngoài tên miền chính thức')).toBeVisible();
  await expectAccessible(page);
});

test('points out the signs of a message without a link, and sends nothing', async ({ page, api }) => {
  await page.goto('/');

  await submit(
    page,
    'Mẹ ơi con đổi số mới, mẹ chuyển khoản gấp cho con 5 triệu, đừng nói với ai trong nhà nhé',
  );

  await expect(page.getByText('Tin nói là người quen đổi số hoặc gặp chuyện gấp.')).toBeInViewport({
    ratio: 1,
  });
  await expect(page.getByText('Tin này không có link để chấm điểm')).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.getByText('Tin đòi chuyển tiền, đặt cọc hoặc đóng phí.')).toBeVisible();
  await expectAccessible(page);
  expect(api.postsTo('/scans')).toEqual([]);
});

test('does not call the message fine when only its link scores low', async ({ page }) => {
  await page.goto('/');

  await submit(
    page,
    'Tai khoan se bi khoa trong 24h, bam https://laisuat-0.example va nhap ma OTP de mo lai',
  );

  await expect(page.getByText('Điểm thấp, nhưng cần xem kỹ')).toBeInViewport({ ratio: 1 });
  await expect(page.getByText('chưa tính những gì nêu ngay bên dưới')).toBeVisible();
  await expect(page.locator('.scan-result').getByText('Chưa thấy dấu hiệu rõ ràng')).toHaveCount(0);
  await expectAccessible(page);
});

/** What a link leads to stops just below the sticky header: neither under it nor far down the screen. */
async function expectBelowHeader(page: Page, target: Locator) {
  const gap = async () => {
    const header = await page.locator('header').first().boundingBox();
    const box = await target.boundingBox();
    return (box?.y ?? 0) - ((header?.y ?? 0) + (header?.height ?? 0));
  };
  await expect.poll(gap).toBeGreaterThanOrEqual(0);
  await expect.poll(gap).toBeLessThan(80);
}

test('jumps to a part of the help page', async ({ page }) => {
  await page.goto('/help');
  await page.getByLabel('Ngân hàng hoặc ví').selectOption('Vietcombank');
  await expect(page.getByRole('link', { name: 'Gọi 1900 54 54 13' })).toHaveAttribute(
    'href',
    'tel:1900545413',
  );
  await page.getByRole('link', { name: 'Đã chuyển tiền' }).click();
  await expectBelowHeader(page, page.locator('#paid'));

  // What was typed for the bank makes one text, and nothing of it is sent.
  await page.getByText('Soạn sẵn nội dung báo ngân hàng và công an').click();
  await page.getByLabel('Số tiền').fill('5.000.000đ');
  await expect(page.locator('#paid').getByText('Số tiền: 5.000.000đ')).toBeVisible();
  await expectAccessible(page);

  // On paper it is a letter to the police and nothing else of the page.
  const letter = page.getByText('ĐƠN TRÌNH BÁO', { exact: true });
  await expect(letter).toBeHidden();
  await page.emulateMedia({ media: 'print' });
  await expect(letter).toBeVisible();
  await expect(page.locator('#paid')).toBeHidden();
  await page.emulateMedia({ media: 'screen' });

  // The address someone was sent opens the same part.
  await page.goto('about:blank');
  await page.goto('/help#installed');
  await expect(page.getByRole('button', { name: /Gửi cho người thân: Đã cài ứng dụng lạ/ })).toBeVisible();
  await expectBelowHeader(page, page.locator('#installed'));
});

test('opens the story of the scam that a sign belongs to, and keeps the message', async ({ page }) => {
  await page.goto('/');
  await submit(page, 'Mẹ ơi con đổi số mới, mẹ chuyển khoản gấp cho con 5 triệu nhé');

  await page.getByRole('link', { name: /Đọc về kiểu lừa này/ }).click();

  const story = page.locator('details#relative');
  await expect(story).toHaveAttribute('open', '');
  await expect(story.locator('summary')).toBeInViewport();
  await expectBelowHeader(page, story);
  await expectAccessible(page);
  await page.goBack();
  await expect(page.getByRole('link', { name: /Đọc về kiểu lừa này/ })).toBeVisible();
});

test('scans what was copied with one tap on a phone', async ({ page, api, isMobile }) => {
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  const pasteButton = page.getByRole('button', { name: 'Dán và kiểm tra' });
  if (!isMobile) {
    await expect(pasteButton).toBeHidden();
    return;
  }
  // Without scrolling first.
  await expect(pasteButton).toBeInViewport({ ratio: 1 });

  await page.evaluate(() => navigator.clipboard.writeText(' '));
  await pasteButton.click();
  await expect(page.getByText('Chưa có chữ nào được sao chép.')).toBeVisible();

  await page.evaluate(
    (text) => navigator.clipboard.writeText(text),
    `Chào chị,\nxác minh tại\n${SUSPICIOUS}`,
  );
  await pasteButton.click();
  await expect(page.getByRole('heading', { name: '70/100' })).toBeVisible();
  expect(api.postsTo('/scans')).toEqual([{ url: SUSPICIOUS }]);
  await expectAccessible(page);
});

test('scans the address inside a link copied from Facebook', async ({ page, api }) => {
  await page.goto('/');

  await submit(page, `https://l.facebook.com/l.php?u=${encodeURIComponent(SUSPICIOUS)}&h=AT0abc`);

  await expect(page.getByRole('heading', { name: '70/100' })).toBeVisible();
  await expect(page.getByText('LinkSentry kiểm tra địa chỉ thật nằm bên trong.')).toBeVisible();
  expect(api.postsTo('/scans')).toEqual([{ url: SUSPICIOUS }]);
});

test('scans the QR code in a pasted screenshot', async ({ page, api }) => {
  await page.goto('/');
  await page.evaluate(
    (bytes) => {
      const clipboardData = new DataTransfer();
      clipboardData.items.add(new File([new Uint8Array(bytes)], 'screenshot.gif', { type: 'image/gif' }));
      document.body.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true }));
    },
    [...encodeQR(SUSPICIOUS, 'gif', { scale: 6 })],
  );

  await expect(page.getByRole('heading', { name: '70/100' })).toBeVisible();
  expect(api.postsTo('/scans')).toEqual([{ url: SUSPICIOUS }]);
});

test('tells that a QR code would sign someone in to an account', async ({ page, api }) => {
  await page.goto('/');
  await page.getByLabel('Chọn ảnh').setInputFiles({
    name: 'qr.gif',
    mimeType: 'image/gif',
    buffer: Buffer.from(encodeQR('tg://login?token=AQIDBAUGBwgJ', 'gif', { scale: 6 })),
  });

  await expect(page.getByRole('heading', { name: 'Đây là mã đăng nhập tài khoản.' })).toBeVisible();
  await page.getByRole('link', { name: 'Đọc về kiểu lừa này' }).click();
  await expect(page.getByRole('heading', { name: 'Nhờ quét mã QR để chiếm Zalo' })).toBeInViewport();
  expect(api.postsTo('/scans')).toEqual([]);
});

/** A chat as a phone shows it, with the link broken over two lines. */
async function chatScreenshot(context: BrowserContext, bubble = 'background:#fff'): Promise<Buffer> {
  const chat = await context.newPage();
  await chat.setViewportSize({ width: 390, height: 300 });
  await chat.setContent(
    `<meta name="viewport" content="width=device-width"><body style="margin:0;background:#dfe6ee;font:16px/1.4 sans-serif"><p style="margin:16px 60px 0 48px;padding:12px;${bubble}">Vietcombank: tài khoản bị khóa. Vui lòng truy cập ${SUSPICIOUS} và nhập mã OTP.</p></body>`,
  );
  const screenshot = await chat.screenshot();
  await chat.close();
  return screenshot;
}

test('reads the message in a screenshot on the device, and checks its link', async ({
  page,
  api,
  context,
}) => {
  test.slow();
  const screenshot = await chatScreenshot(context);
  await page.goto('/');

  await page
    .getByLabel('Chọn ảnh', { exact: true })
    .and(page.locator('input'))
    .setInputFiles({ name: 'chat.png', mimeType: 'image/png', buffer: screenshot });

  await expect(page.getByRole('heading', { name: '70/100' })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText('Đây là chữ đọc được từ ảnh')).toBeVisible();
  await expect(page.getByText('Tin đòi mã OTP, mật khẩu hoặc số thẻ.')).toBeVisible();
  expect(api.postsTo('/scans')).toEqual([{ url: SUSPICIOUS }]);
});

test('reads a screenshot shared from another app', async ({ page, api, context }) => {
  test.slow();
  // White on a colour, as in Messenger.
  const screenshot = await chatScreenshot(context, 'color:#fff;background:linear-gradient(#a033ff,#0084ff)');
  await page.goto('/');
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);

  await page.evaluate(
    (bytes) => {
      const form = document.createElement('form');
      form.method = 'POST';
      form.action = '/share-target';
      form.enctype = 'multipart/form-data';
      const field = document.createElement('input');
      field.type = 'file';
      field.name = 'image';
      const picked = new DataTransfer();
      picked.items.add(new File([new Uint8Array(bytes)], 'chat.png', { type: 'image/png' }));
      field.files = picked.files;
      form.append(field);
      document.body.append(form);
      form.submit();
    },
    [...screenshot],
  );

  await expect(page.getByRole('heading', { name: '70/100' })).toBeVisible({ timeout: 30_000 });
  expect(api.postsTo('/scans')).toEqual([{ url: SUSPICIOUS }]);
});

test('points out a foreign number inside a message', async ({ page, api }) => {
  await page.goto('/');

  await submit(page, 'Chuc mung ban trung thuong xe SH, goi ngay +855 12 345 678 de nhan qua');

  await expect(page.getByText('Số điện thoại trong tin này')).toBeInViewport();
  await expect(page.getByText('Đây là số nước ngoài (Campuchia).')).toBeVisible();
  await expectAccessible(page);
  expect(api.postsTo('/scans')).toEqual([]);
});

test('prints the tips on one page, without the site around them', async ({ page }) => {
  await page.goto('/scams');
  await page.getByRole('link', { name: 'In một trang chữ to cho người lớn tuổi' }).click();
  await expect(page.getByRole('heading', { name: /^Sáu điều nhớ/ })).toBeVisible();
  await expectAccessible(page);

  const pageCount = async () =>
    (await page.pdf({ preferCSSPageSize: true })).toString('latin1').match(/\/Type \/Page\b/g)?.length;
  expect(await pageCount()).toBe(1);
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  expect(await pageCount()).toBe(1);
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('banner')).toBeHidden();
  await expect(page.getByRole('contentinfo')).toBeHidden();
});

test('explains a phone number without sending it', async ({ page, api }) => {
  await page.goto('/');

  await submit(page, '+855 12 345 678');

  await expect(page.getByText('Đây là số nước ngoài (Campuchia).')).toBeInViewport();
  await expectAccessible(page);
  expect(api.postsTo('/scans')).toEqual([]);
});

test('lets a sample of a common scam be tried', async ({ page, api }) => {
  await page.goto('/');
  await page.getByRole('main').getByRole('link', { name: 'Các kiểu lừa hay gặp' }).click();
  await expect(page.getByRole('heading', { name: 'Các kiểu lừa hay gặp', level: 1 })).toBeVisible();
  await expectAccessible(page);

  await page.getByRole('heading', { name: 'Giả người thân mượn tiền' }).click();
  await expectAccessible(page);
  await page.getByRole('link', { name: 'Đưa vào ô kiểm tra: Giả người thân mượn tiền' }).click();
  await expect(page.getByText('Đây là tin mẫu.')).toBeVisible();
  await page.getByRole('button', { name: 'Kiểm tra', exact: true }).click();

  await expect(page.getByText('Tin nói là người quen đổi số hoặc gặp chuyện gấp.')).toBeVisible();
  expect(api.postsTo('/scans')).toEqual([]);
});

test('shows which letters of a fake name are unusual', async ({ page }) => {
  await page.goto('/');

  // The first "а" is Cyrillic.
  await submit(page, 'https://www.binаnce.top/');

  await expect(page.getByText('www.binаnce.top', { exact: true })).toBeVisible();
  await expect(page.locator('mark')).toHaveText(['а']);
  await expect(page.getByText('xn--binnce-5nf.top').first()).toBeVisible();
  await expect(page.getByText('Không xác định được tên miền đã đăng ký')).toBeHidden();
  await expectAccessible(page);
});

test('waits for a sleeping server, then scans by itself', async ({ page, api }) => {
  api.isAsleep = true;
  await page.goto('/');

  await submit(page, SUSPICIOUS);
  await expect(page.getByText('Link sẽ được kiểm tra ngay khi máy chủ sẵn sàng.')).toBeVisible();
  await expectAccessible(page);
  expect(api.posts).toEqual([]);

  api.isAsleep = false;
  await expect(page.getByRole('heading', { name: 'Nên làm gì tiếp?' })).toBeVisible({ timeout: 15_000 });
  expect(api.postsTo('/scans')).toEqual([{ url: SUSPICIOUS }]);
});

test('shows on the screen why a scan was refused, and leads on', async ({ page, api }) => {
  api.isOutOfScans = true;
  await page.goto('/');
  await submit(page, SUSPICIOUS);

  const alert = page.getByRole('alert');
  await expect(alert).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('button', { name: 'Mở khung chat trợ giúp' })).toBeVisible();
  await alert.getByRole('link').click();
  await expect(page).toHaveURL('/license');
});

test('answers in the chatbot, and keeps links out of it', async ({ page, api }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Mở khung chat trợ giúp' }).click();
  // Text in a collapsed panel still counts as visible, so its size is checked too.
  const panel = await page.locator('.chat-panel').boundingBox();
  const { width, height } = page.viewportSize() ?? { width: 0, height: 0 };
  expect(panel?.height).toBeGreaterThan(400);
  expect(panel?.x).toBeGreaterThanOrEqual(0);
  expect((panel?.x ?? 0) + (panel?.width ?? 0)).toBeLessThanOrEqual(width);
  expect((panel?.y ?? 0) + (panel?.height ?? 0)).toBeLessThanOrEqual(height);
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

  await expect(page.getByRole('heading', { name: 'Nên làm gì tiếp?' })).toBeVisible();
  expect(api.postsTo('/scans')).toEqual([{ url: SUSPICIOUS }]);
  expect(page.url()).not.toContain('xac-minh');
});

test('leaves the keyboard focus on the button that was pressed', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Link, tin nhắn hoặc số điện thoại', { exact: true }).fill(SUSPICIOUS);
  const button = page.getByRole('button', { name: 'Kiểm tra', exact: true });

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
    ['/call.html', 'Có người lạ đang gọi?'],
    ['/pay.html', 'Sắp chuyển tiền?'],
    ['/prepare.html', 'Cài sẵn để khó bị lừa hơn'],
    ['/scams.html', 'Các kiểu lừa hay gặp'],
    ['/official.html', 'Tên miền chính thức'],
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

test('tells search engines which pages to list', async ({ page, request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Disallow: /admin');
  expect(robots).toContain('Sitemap: https://link-sentry-web.vercel.app/sitemap.xml');

  const sitemap = await (await request.get('/sitemap.xml')).text();
  const paths = [...sitemap.matchAll(/<loc>https:\/\/link-sentry-web\.vercel\.app(\/\w*)<\/loc>/g)].map(
    ([, path]) => path ?? '',
  );
  expect(paths).toHaveLength(10);
  for (const path of paths) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText('Không tìm thấy trang')).toHaveCount(0);
  }
});

test('keeps what was ticked on the page that prepares a phone, after a reload', async ({ page, api }) => {
  await page.goto('/prepare');
  await page.getByRole('checkbox', { name: /Hạ hạn mức chuyển tiền/ }).check();
  await expect(page.getByText('Đã làm 1/10 việc')).toBeVisible();
  await expectAccessible(page);
  await page.reload();

  await expect(page.getByRole('checkbox', { name: /Hạ hạn mức chuyển tiền/ })).toBeChecked();
  expect(api.postsTo('/scans')).toEqual([]);
});

test('offers to call the relative saved on the device, and sends the number nowhere', async ({
  page,
  api,
}) => {
  await page.goto('/pay');
  await page.getByRole('link', { name: /^Lưu sẵn số một người nhà/ }).click();
  await expect(page.getByLabel('Số điện thoại')).toBeInViewport();
  await page.getByLabel(/^Tên, ví dụ/).fill('Con gái');
  await page.getByLabel('Số điện thoại').fill('0912 345 678');
  await page.getByRole('button', { name: 'Lưu số' }).click();
  await expect(page.getByText('Con gái: 0912345678')).toBeVisible();
  await expectAccessible(page);

  await page.goto('/');
  await submit(page, 'Mẹ chuyển gấp 20 triệu vào tài khoản này, đừng nói với ai');
  await expect(page.getByRole('link', { name: 'Gọi Con gái' })).toHaveAttribute('href', 'tel:0912345678');
  await expectAccessible(page);
  expect(api.postsTo('/scans')).toEqual([]);
});

test('finds the official domain of a name, in the menu and from the scanner', async ({ page, api }) => {
  await page.goto('/');
  await submit(page, 'trang web của VNeID');
  await expect(page.getByText('vneid.gov.vn', { exact: true })).toBeVisible();
  await expectAccessible(page);

  await page
    .getByRole('navigation', { name: 'Điều hướng chính' })
    .getByRole('link', { name: 'Trang thật' })
    .click();
  await expect(page.getByRole('heading', { name: 'Tên miền chính thức', level: 1 })).toBeVisible();
  await page.getByText('Ngân hàng', { exact: true }).click();
  await expect(page.getByText('techcombank.com.vn', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: '1800 588 822' })).toBeVisible();
  await expectAccessible(page);

  await page.getByLabel('Tìm theo tên').fill('bao hiem');
  await expect(page.getByText('baohiemxahoi.gov.vn', { exact: true })).toBeVisible();
  await expect(page.getByText('techcombank.com.vn', { exact: true })).toBeHidden();
  await expectAccessible(page);
  expect(api.postsTo('/scans')).toEqual([]);
});

test('remembers the domain and score of a check on this device, until it is cleared', async ({ page }) => {
  await page.goto('/');
  await submit(page, SUSPICIOUS);
  await expect(page.getByRole('heading', { name: '70/100' })).toBeVisible();
  await page.reload();

  await page.getByText('Đã kiểm tra trên máy này (1)').click();
  await expect(page.getByText('70/100')).toBeVisible();
  await expectAccessible(page);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('dang-nhap');

  await page.getByRole('button', { name: 'Xoá danh sách' }).click();
  await expect(page.getByText(/Đã kiểm tra trên máy này/)).toHaveCount(0);
});

test('still shows a result after a look at the help, without another scan', async ({ page, api }) => {
  await page.goto('/');
  await submit(page, SUSPICIOUS);
  await page.getByRole('link', { name: 'Đã lỡ bấm hoặc nhập thông tin?' }).click();
  await expect(page.getByRole('heading', { name: 'Lỡ bấm rồi thì làm gì?' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { name: '70/100' })).toBeVisible();
  expect(api.postsTo('/scans')).toHaveLength(1);
});

test('still shows a checked list after a look at another page', async ({ page }) => {
  const menu = page.getByRole('navigation', { name: 'Điều hướng chính' });
  await page.goto('/');
  await submit(page, `Xem ${OFFICIAL} và ${SUSPICIOUS} nhé`);
  await page.getByRole('button', { name: 'Kiểm tra 2 link' }).click();
  await expect(page.getByText('Đã kiểm tra 2/2 link.')).toBeVisible();
  await menu.getByRole('link', { name: 'Trò chơi' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Link thật hay giả?' })).toBeVisible();
  await menu.getByRole('link', { name: 'Kiểm tra' }).click();
  await expect(page.getByText('Đã kiểm tra 2/2 link.')).toBeVisible();
});

test('shows where a transfer code sends the money, and sends nothing itself', async ({ page, api }) => {
  await page.goto('/');
  await submit(
    page,
    '00020101021238570010A00000072701270006970436011300110012345670208QRIBFTTA5303704540715000005802VN62180814Tien coc phong63041BC2',
  );
  await expect(page.getByRole('heading', { name: 'Mã này chuyển tiền tới' })).toBeInViewport();
  await expect(page.getByText('0011001234567', { exact: true })).toBeVisible();
  await expect(page.getByText(/^1\.500\.000/)).toBeVisible();
  await expectAccessible(page);
  expect(api.postsTo('/scans')).toEqual([]);
});

test('scores the domain of a sender, and explains a free mailbox', async ({ page, api }) => {
  await page.goto('/');
  await submit(page, 'Vietcombank <hotro@gmail.com>');
  await expect(page.getByRole('heading', { name: /^gmail\.com là dịch vụ thư miễn phí/ })).toBeVisible();
  await expectAccessible(page);
  expect(api.postsTo('/scans')).toEqual([]);

  await submit(page, 'nguyen.van.a@vcb-xacthuc.top');
  await expect(page.getByText(/chỉ gửi và chấm điểm phần sau @/)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Nên làm gì tiếp?' })).toBeVisible();
  expect(api.postsTo('/scans')).toEqual([{ url: 'https://vcb-xacthuc.top' }]);
});

test('explains the answers of the quiz', async ({ page, api }) => {
  await page.goto('/');
  await page.getByRole('main').getByRole('link', { name: 'Link thật hay giả?' }).click();
  await expectAccessible(page);

  await page.getByRole('button', { name: 'Giả', exact: true }).click();

  await expect(page.getByText('Tên miền đã đăng ký:')).toBeVisible();
  await expectAccessible(page);

  await page.getByRole('link', { name: 'Đoán tin nhắn' }).click();
  await expect(page.getByRole('heading', { name: 'Có nên dừng lại không?', level: 1 })).toBeVisible();
  await page.getByRole('button', { name: 'Nên dừng lại' }).click();
  await expect(page.getByRole('button', { name: 'Câu tiếp theo' })).toBeFocused();
  await expectAccessible(page);
  expect(api.postsTo('/scans')).toEqual([]);
});

test('says so when the app cannot be loaded', async ({ page }) => {
  await page.route('**/assets/index-*.js', (route) => route.abort());
  await page.goto('/');
  const message = page.getByText('LinkSentry chưa tải được');
  await expect(message).toBeHidden();
  await expect(message).toBeVisible({ timeout: 10_000 });
  await expectAccessible(page);

  // The network is back.
  await page.unroute('**/assets/index-*.js');
  await page.getByRole('link', { name: 'tải lại trang' }).click();
  await expect(page.getByRole('button', { name: 'Kiểm tra', exact: true })).toBeVisible();
  await expect(message).toHaveCount(0);
});

/** Opens the site and waits until the worker kept what it needs to open without a network. */
async function openAndKeep(page: Page, path: string) {
  await page.goto(path);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await page.reload();
  await page.waitForFunction(async () => {
    const kept = (await (await caches.open('linksentry-offline')).keys()).map(({ url }) => url);
    return kept.some((url) => /index-.*\.js$/.test(url)) && kept.some((url) => /HelpPage-.*\.js$/.test(url));
  });
}

test('opens without a network, and still points out what a message does', async ({ page, api, context }) => {
  await openAndKeep(page, '/help?from=private');
  await context.setOffline(true);

  await page.goto('/');
  await submit(page, 'Mẹ ơi con đổi số mới, mẹ chuyển khoản gấp cho con 5 triệu');
  await expect(page.getByText(/^Tin đòi chuyển tiền/)).toBeVisible();
  await page.goto('/help#paid');
  await expect(page.getByRole('heading', { name: 'Đã chuyển tiền' })).toBeVisible();
  expect(api.postsTo('/scans')).toEqual([]);

  const kept = await page.evaluate(async () => {
    const cache = await caches.open('linksentry-offline');
    const requests = await cache.keys();
    const responses = await cache.matchAll();
    return [...requests, ...responses].map(({ url }) => url).join('\n');
  });
  expect(kept).not.toMatch(/private|\/help/);
});

test('shows the page of the network, not the kept one, when there is a network', async ({ page }) => {
  await openAndKeep(page, '/help');
  await page.evaluate(async () => {
    const old = new Response('<h1>old version</h1>', { headers: { 'content-type': 'text/html' } });
    await (await caches.open('linksentry-offline')).put('/', old);
  });

  await page.goto('/');

  await expect(page.getByRole('button', { name: 'Kiểm tra', exact: true })).toBeVisible();
  await expect(page.getByText('old version')).toHaveCount(0);
});

test('still opens a page whose file is gone since a newer version went live', async ({ page, context }) => {
  await openAndKeep(page, '/help');
  let asked = 0;
  await context.route('**/assets/HelpPage-*.js', async (route) => {
    asked += 1;
    await route.fulfill({ status: 200, contentType: 'text/html', body: '<h1>the page itself</h1>' });
  });

  await page.goto('/');
  await page.getByRole('link', { name: 'Trợ giúp', exact: true }).first().click();

  await expect(page.getByRole('heading', { name: 'Đã chuyển tiền' })).toBeVisible();
  expect(asked).toBe(1);
});
