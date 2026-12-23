import { readFileSync } from 'node:fs';

import { defineConfig, mergeConfig, type Plugin } from 'vite';

import baseConfig from './vite.config.ts';

interface VercelConfig {
  headers: { source: string; headers: { key: string; value: string }[] }[];
}

const vercel = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf-8')) as VercelConfig;

/** Sends the headers Vercel sends: those of every rule for the path, where a later rule wins. */
const vercelHeaders: Plugin = {
  name: 'vercel-headers',
  configurePreviewServer(server) {
    server.middlewares.use((request, response, next) => {
      const path = (request.url ?? '/').split('?')[0] ?? '/';
      for (const { source, headers } of vercel.headers) {
        if (new RegExp(`^${source}$`).test(path)) {
          headers.forEach(({ key, value }) => response.setHeader(key, value));
        }
      }
      next();
    });
  },
};

/** The production build served with the headers Vercel sends, for the tests in `e2e/`. */
export default mergeConfig(
  baseConfig,
  defineConfig({
    plugins: [vercelHeaders],
    build: { outDir: 'dist-e2e', emptyOutDir: true },
    preview: { port: 4180, strictPort: true },
  }),
);
