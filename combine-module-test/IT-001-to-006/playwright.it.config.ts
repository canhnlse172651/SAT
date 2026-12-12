import { defineConfig, devices } from '@playwright/test';

// IT suite 001–006 + 008. Each group runs against its own hermetic server (own port, own in-memory MongoDB),
// because the dev clock is server-wide. Build once first: node .sdd/scripts/sdd.mjs run build
// Run: IT_PORT=4181 IT_GROUP=IT-A npx playwright test -c combine-module-test/IT-001-to-006/playwright.it.config.ts
const PORT = Number(process.env.IT_PORT ?? 4180);
const group = process.env.IT_GROUP ?? '';
const runDir =
  process.env.IT_RUN_DIR ?? `combine-module-test/IT-001-to-006/test-results/${group || 'all'}`;

export default defineConfig({
  testDir: './e2e',
  testMatch: group ? `${group}/**/*.spec.ts` : '**/*.spec.ts',
  outputDir: `../../${runDir}/artifacts`,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 180_000,
  reporter: [['list'], ['json', { outputFile: `../../${runDir}/results.json` }]],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'node tests/e2e/server.mjs',
    cwd: '../..',
    url: `http://127.0.0.1:${PORT}/api/ready`,
    reuseExistingServer: false,
    timeout: 240_000,
    env: { PORT: String(PORT) },
  },
});
