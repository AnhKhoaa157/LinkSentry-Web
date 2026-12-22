import { readFileSync } from 'node:fs';

import { defineConfig, mergeConfig } from 'vite';

import baseConfig from './vite.config.ts';

interface VercelConfig {
  headers: { headers: { key: string; value: string }[] }[];
}

const vercel = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf-8')) as VercelConfig;

/** The production build served with the headers Vercel sends, for the tests in `e2e/`. */
export default mergeConfig(
  baseConfig,
  defineConfig({
    build: { outDir: 'dist-e2e', emptyOutDir: true },
    preview: {
      port: 4180,
      strictPort: true,
      headers: Object.fromEntries(
        vercel.headers.flatMap((rule) => rule.headers.map(({ key, value }) => [key, value])),
      ),
    },
  }),
);
