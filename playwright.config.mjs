// Smoke tests for the app in a real browser. They use the live county and city map services, so they need a connection
// and can fail when a service is down. Run: npm test   (or: npx playwright test --headed to watch)
import {defineConfig} from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  timeout: 120000,
  expect: {timeout: 30000},
  retries: 1,
  workers: 2,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:8767',
    viewport: {width: 430, height: 900},   // about an iPhone's screen
    serviceWorkers: 'block',               // always test the files on disk, not a cached copy
    trace: 'off',
  },
  webServer: {command: 'node tools/serve.mjs 8767', url: 'http://localhost:8767/', reuseExistingServer: true},
});
