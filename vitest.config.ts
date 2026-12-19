import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  resolve: {
    alias: { '~': fileURLToPath(new URL('./app', import.meta.url)) },
  },
  test: {
    // Node only. Anything needing real layout, input or WebGL belongs in e2e/.
    environment: 'node',
    include: ['app/**/*.test.ts', 'tools/**/*.test.ts'],
    globalSetup: ['tools/test/global-setup.ts'],
    // The API tests share one database; files run one after another so a
    // truncate in one never lands in the middle of another.
    fileParallelism: false,
  },
});
