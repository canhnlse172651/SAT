import { defineConfig, devices } from '@playwright/test';

// Replays the scripts the QA agent saved for one module (specs/NNN-*/testing/e2e/*.spec.ts) against the same
// hermetic backend as tests/e2e. Driven by scripts/replay-module-tests.mjs, which sets the variables below.
// SAT_QA_PORT lets several QA runs (one hermetic server each) replay side by side; default as tests/e2e.
const PORT = Number(process.env['SAT_QA_PORT'] ?? 4173);
const testDir = process.env.SAT_MODULE_TEST_DIR;
const outDir = process.env.SAT_MODULE_RUN_DIR;
if (!testDir || !outDir)
  throw new Error('Run through: node .sdd/scripts/sdd.mjs run test:modules -- <NNN>');

export default defineConfig({
  testDir,
  outputDir: `${outDir}/artifacts`,
  fullyParallel: false,
  // One worker: every saved script shares one server, the dev clock (/api/dev/clock) and the seed accounts, so
  // parallel workers expired or revoked each other's sessions (42 false failures on 2026-12-11, REG-04).
  workers: 1,
  retries: 0,
  reporter: [['list'], ['json', { outputFile: `${outDir}/results.json` }]],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    screenshot: 'only-on-failure',
    // No DOM snapshots: capturing one per action (every wheel tick) of a 300-block page takes ~200 ms on the page's main
    // thread and distorts the frame-rate figures of TC-098 (15–20 fps with snapshots, 60 fps without).
    trace: { mode: 'retain-on-failure', snapshots: false, screenshots: false },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run build && node tests/e2e/server.mjs',
    url: `http://127.0.0.1:${PORT}/api/ready`,
    reuseExistingServer: true,
    timeout: 240_000,
    env: { PORT: String(PORT) },
  },
});
