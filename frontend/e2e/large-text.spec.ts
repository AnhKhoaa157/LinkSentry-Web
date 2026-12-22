import { expect, type PlaywrightTestConfig } from '@playwright/test';

import config from '../playwright.config.ts';
import { expectAccessible, test } from './support.ts';

const { launchOptions }: NonNullable<PlaywrightTestConfig['use']> = config.use ?? {};

// What "very large" text in the browser's settings does; the default is 16.
test.use({ launchOptions: { ...launchOptions, args: ['--blink-settings=defaultFontSize=26'] } });

test('keeps the header readable with very large text', async ({ page }) => {
  await page.goto('/');
  const name = await page.locator('.site-header').getByText('LinkSentry').boundingBox();
  const controls = await page.locator('.site-header__controls').boundingBox();
  if (!name || !controls) {
    throw new Error('the header is not shown');
  }

  const isBeside = name.x + name.width <= controls.x;
  const isAbove = name.y + name.height <= controls.y;
  expect(isBeside || isAbove, 'the buttons must not cover the name').toBe(true);
  await expectAccessible(page);
});
