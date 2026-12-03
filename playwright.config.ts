/**
 * Playwright E2E test configuration for OmniFeedback
 *
 * Uses Vite dev server to serve the test fixture application.
 * Tests are located in tests/e2e/ directory.
 */

import { defineConfig, devices } from '@playwright/test';

/** Port of the fixture app (override with E2E_PORT if it is taken) */
const PORT = Number(process.env.E2E_PORT ?? 5199);

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: `http://localhost:${String(PORT)}`,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  /* Start Vite dev server before running tests */
  webServer: {
    command: `npx vite --config tests/e2e/fixtures/vite.config.ts --port ${String(PORT)} --strictPort`,
    url: `http://localhost:${String(PORT)}`,
    // Never attach to a server someone else started on the same port
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
