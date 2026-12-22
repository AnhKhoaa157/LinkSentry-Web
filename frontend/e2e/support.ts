import AxeBuilder from '@axe-core/playwright';
import { expect, test as base, type BrowserContext, type Page } from '@playwright/test';

import { FakeApi } from './fakeApi.ts';

export const SUSPICIOUS = 'https://vietcombank.com.vn.xac-minh-tai-khoan.top/dang-nhap';
export const OFFICIAL = 'https://vietcombank.com.vn/khuyen-mai';

/** Script errors, and anything the Content-Security-Policy blocked, on every page of `context`. */
export function watchForProblems(context: BrowserContext): string[] {
  const problems: string[] = [];
  context.on('weberror', (error) => problems.push(error.error().message));
  context.on('console', (message) => {
    if (message.text().includes('Content Security Policy')) {
      problems.push(message.text());
    }
  });
  return problems;
}

export const test = base.extend<{ api: FakeApi }>({
  api: [
    async ({ context }, use) => {
      const api = new FakeApi();
      await api.attach(context);
      const problems = watchForProblems(context);

      await use(api);

      expect(api.strangers, 'no host but the API may ever be contacted').toEqual([]);
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});

export async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(({ id, nodes }) => ({ id, html: nodes.map((node) => node.html) }))).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThan(1);
}
