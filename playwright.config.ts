import { defineConfig, devices } from '@playwright/test';

// E2E_PORT is a shell variable (`E2E_PORT=3210 yarn e2e`), not read from .env files.
const PORT = Number(process.env.E2E_PORT ?? 3100);
const ORIGIN = `http://localhost:${PORT}`;

// The checks run against the production build, as a visitor gets it.
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: { baseURL: ORIGIN },
  // Removes the file in public/ that the web server's command below creates (e2e/public-fixture.mjs).
  globalTeardown: './scripts/e2e-global-teardown.mjs',
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `node e2e/public-fixture.mjs create && yarn build && yarn start --port ${PORT}`,
    url: `${ORIGIN}/en`,
    timeout: 180_000,
    reuseExistingServer: false,
    // A production build needs SITE_URL (src/lib/env.ts): here it is the server under test.
    // AWARDS_SOURCE makes this build list made-up rows, so no database is needed
    // (next.config.ts, src/services/awards.ts). No other build includes them.
    env: { NEXT_TELEMETRY_DISABLED: '1', SITE_URL: ORIGIN, AWARDS_SOURCE: 'e2e-fixtures' },
  },
});
