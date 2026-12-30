import { defineConfig } from '@playwright/test';

// Start the backend first and set E2E_LOGIN and E2E_PASSWORD to an owner login in a test database.
const size = (name, width, height, extra) => ({ name, use: { viewport: { width, height }, ...extra } });

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  timeout: 60000,
  reporter: 'list',
  // Set E2E_CHROME to use a Chrome that is already installed, by its path.
  use: { launchOptions: { executablePath: process.env.E2E_CHROME }, baseURL: process.env.E2E_URL ?? 'http://localhost:5173', screenshot: 'only-on-failure' },
  projects: [
    size('phone', 360, 740, { hasTouch: true }),
    size('tablet', 820, 1180, { hasTouch: true }),
    size('computer', 1366, 850),
  ],
});
