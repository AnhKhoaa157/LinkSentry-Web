import { expect, type Locator } from '@playwright/test';

import { expectAccessible, test } from './support.ts';

test('shows the history of a licensed installation, page by page and by risk', async ({ page, api }) => {
  // A new installation starts without a licence; an administrator grants one later.
  await page.goto('/license');
  await expect(page.getByText('TEST-CODE').first()).toBeVisible();
  api.isLicensed = true;
  await page.goto('/history');

  const scans = page.getByRole('link', { name: /^Xem chi tiết cho/ });
  await expect(scans).toHaveCount(1);
  await expect(page.locator('a[href*="xac-minh-tai-khoan"]')).toHaveCount(0);
  await expectAccessible(page);

  // The list and the summary once shared the width, a word per line; the menu once took two rows.
  const width = (locator: Locator) => locator.evaluate((element) => element.clientWidth);
  const main = await width(page.getByRole('main'));
  expect(await width(page.getByRole('region', { name: 'Phân bố mức rủi ro' }))).toBeGreaterThan(main * 0.4);
  const menu = page.getByRole('navigation', { name: 'Điều hướng chính' });
  expect(await menu.evaluate((element) => element.clientHeight)).toBeLessThan(60);

  await page.getByRole('button', { name: 'Tải thêm' }).click();
  await expect(scans).toHaveCount(2);

  await page.getByRole('button', { name: 'Mức rủi ro Tất cả mức rủi ro' }).click();
  await page.getByRole('option', { name: 'Rủi ro thấp' }).click();
  await expect(page.getByRole('button', { name: 'Mức rủi ro Rủi ro thấp' })).toBeFocused();
  await expect(scans).toHaveCount(1);
  await expect(scans).toHaveAccessibleName('Xem chi tiết cho vietcombank.com.vn');
});

test('asks for a licence before it shows any history', async ({ page }) => {
  await page.goto('/history');

  await expect(page.getByText('TEST-CODE')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Các bản quét được lưu' })).toHaveCount(0);
  await expectAccessible(page);
});

test('lets an administrator sign in and create a licence', async ({ page, api }) => {
  await page.goto('/admin');
  await expect(page.getByRole('heading', { name: 'Đăng nhập quản trị' })).toBeVisible();
  await expectAccessible(page);

  await page.getByLabel('Tên người dùng').fill('admin');
  await page.getByLabel('Mật khẩu').fill('not-a-real-password');
  await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
  await page.getByLabel('Nhãn').fill('Gia đình');
  await page.getByRole('button', { name: 'Tạo giấy phép', exact: true }).click();

  await expect(page.getByText('Đã tạo giấy phép.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Tạo giấy phép', exact: true })).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Gia đình' }).first()).toBeVisible();
  expect(api.postsTo('/admin/licenses')).toEqual([expect.objectContaining({ label: 'Gia đình' })]);
  await expectAccessible(page);
});
