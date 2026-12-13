import { defineConfig } from '@playwright/test';

const PORT = 4322;

// The tests run against the built site (`dist/`) served by `astro preview`.
// Build first: `npm run verify` does the build, the dist scan and the tests in one go.
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    // On a PC with Chrome installed, use it. CI installs Playwright's own Chromium.
    // No Chrome? Run npx playwright install chromium and set PW_CHANNEL=chromium.
    channel: process.env.PW_CHANNEL ?? (process.env.CI ? undefined : 'chrome'),
  },
  webServer: {
    command: `npx astro preview --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
  projects: [
    { name: 'site', testIgnore: /shots\.spec/ },
    // Full-page screenshots for the verify skill. Not part of `npm test`.
    { name: 'shots', testMatch: /shots\.spec/ },
  ],
});
