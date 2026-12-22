import { defineConfig, devices } from '@playwright/test';

import { API_ORIGIN } from './e2e/fakeApi.ts';

const isCi = Boolean(process.env.CI);
// For a machine that already has a Chromium and cannot download another one.
const executablePath = process.env.CHROMIUM_PATH;

export default defineConfig({
  testDir: 'e2e',
  outputDir: 'e2e-results',
  fullyParallel: true,
  forbidOnly: isCi,
  retries: isCi ? 1 : 0,
  reporter: isCi ? [['github'], ['list']] : 'list',
  use: {
    baseURL: 'http://localhost:4180',
    locale: 'vi-VN',
    contextOptions: { reducedMotion: 'reduce' },
    trace: 'on-first-retry',
    launchOptions: executablePath === undefined ? {} : { executablePath },
  },
  projects: [
    {
      name: 'phone',
      testIgnore: '**/extension.spec.ts',
      use: { ...devices['Pixel 7'], colorScheme: 'light' },
    },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], colorScheme: 'dark' } },
  ],
  webServer: {
    command:
      'npx vite build --config vite.e2e.config.ts && npx vite preview --config vite.e2e.config.ts --outDir dist-e2e',
    url: 'http://localhost:4180',
    env: { VITE_API_BASE_URL: API_ORIGIN },
    reuseExistingServer: false,
  },
});
