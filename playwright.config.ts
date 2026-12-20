import { defineConfig, devices } from '@playwright/test';

// Headless Chromium has no GPU, so WebGL needs ANGLE's software renderer.
// PW_HEADED=1 runs against the real GPU instead.
const headed = process.env.PW_HEADED === '1';
const webglArgs = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];

export const E2E_DATABASE_URL = process.env.E2E_DATABASE_URL ?? 'postgres://postgres@localhost:5432/strboard_e2e';
const PORT = 5275;

export default defineConfig({
  testDir: './e2e',
  // One database, one server: specs run in order so a reset never lands mid-test.
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  globalSetup: './e2e/global-setup.ts',

  use: {
    baseURL: `http://localhost:${String(PORT)}`,
    trace: 'off',
    permissions: ['clipboard-read', 'clipboard-write'],
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], launchOptions: { args: headed ? [] : webglArgs } },
    },
    {
      // Cyrus develops in a Firefox-based browser; the sky, the masks on the
      // tinted stars and EventSource all differ enough between engines to check.
      name: 'firefox',
      use: { ...devices['Desktop Firefox'], permissions: [] },
    },
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'], launchOptions: { args: headed ? [] : webglArgs } },
      testMatch: /board\.spec\.ts/,
    },
  ],

  webServer: {
    command: `react-router dev --port ${String(PORT)}`,
    url: `http://localhost:${String(PORT)}/api/health`,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      DATABASE_URL: E2E_DATABASE_URL,
      APP_SECRET: 'e2e-secret-that-is-at-least-32-characters',
      POSTER_HASH_SALT: 'e2e-salt-16-chars',
      ADMIN_PASSWORD: 'e2e admin password',
      BLOCKED_WORDS: 'heck',
      POW_COUNTER_MIN: '1',
      POW_COUNTER_MAX: '5',
      // Each test posts from its own made-up address (see e2e/fixtures.ts), so
      // the real per-sender rate limit applies without tests sharing a budget.
      TRUST_PROXY: '1',
      PUBLIC_ORIGIN: `http://localhost:${String(PORT)}`,
    },
  },
});
