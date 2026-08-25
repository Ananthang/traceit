import {defineConfig} from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: true,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'retain-on-failure',
  },
  projects: [
    {name: 'e2e', testMatch: 'e2e/**/*.spec.ts'},
    {name: 'accessibility', testMatch: 'accessibility/**/*.spec.ts'},
    {name: 'performance', testMatch: 'performance/**/*.spec.ts'},
    {
      name: 'browser-lifecycle',
      testMatch: 'browser_lifecycle/**/*.spec.ts',
    },
    {name: 'fixture-build', testMatch: 'fixture_build/**/*.spec.ts'},
    {
      name: 'extension-capture',
      testMatch: 'extension/**/*.spec.ts',
      use: {
        // launched per-test via chromium.launchPersistentContext; see fixture below
        headless: false,
      },
    },
  ],
  webServer: {
    command: 'node tools/build/serve_dist.mjs',
    url: 'http://127.0.0.1:4173/health',
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
