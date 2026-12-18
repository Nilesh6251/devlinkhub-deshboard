import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  timeout: 150_000,
  expect: { timeout: 25_000 },
  globalSetup: process.env.PLAYWRIGHT_BASE_URL ? undefined : './tests/server.ts',
  retries: 0,
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5186',
    channel: 'chrome',
    headless: true,
    viewport: { width: 1280, height: 800 },
  },
});
