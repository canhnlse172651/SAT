// Hermetic e2e backend: an in-memory MongoDB plus the production build (the API also serves the SPA).
// NODE_ENV=test (not production): ADR-0008 forbids production with dev adapters, and the dev-only
// /api/dev/* endpoints (session, outbox) the e2e tests use exist only in development and test.
const port = process.env.PORT ?? '4173';
import { spawn, spawnSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { startMongo, stopMongo } from '../support/mongo-dir.mjs';

const { mongo, dbPath } = await startMongo();
const env = {
  ...process.env,
  NODE_ENV: 'test',
  PORT: port,
  // Same origin as Playwright's baseURL, so writes pass the Origin check (send an Origin header).
  APP_ORIGIN: `http://127.0.0.1:${port}`,
  MONGODB_URI: mongo.getUri('sat-e2e'),
  WEB_DIST_DIR: 'apps/web/dist',
  // quiet by default; QA cases that read the structured logs (017 TC-159, 018 TC-104) start it with LOG_LEVEL=info
  LOG_LEVEL: process.env.LOG_LEVEL ?? 'warn',
};
// Seed the dev workspace (1 GV + 3 HV) so POST /api/dev/session has users to sign in as.
const seeded = spawnSync(process.execPath, ['apps/api/dist/seed.js'], { env, stdio: 'inherit' });
if (seeded.status !== 0) {
  await stopMongo(mongo, dbPath);
  process.exit(seeded.status ?? 1);
}
const api = spawn(process.execPath, ['--enable-source-maps', 'apps/api/dist/main.js'], {
  stdio: 'inherit',
  env,
});

// taskkill /F skips all of this; the next start's sweep (tests/support/mongo-dir.mjs) removes the folder then.
let stopping = false;
const stop = (code) => {
  if (stopping) return;
  stopping = true;
  api.kill('SIGTERM');
  stopMongo(mongo, dbPath).finally(() => process.exit(code));
};
process.on('exit', () => {
  api.kill('SIGTERM');
  try {
    rmSync(dbPath, { recursive: true, force: true });
  } catch {
    /* mongod may still hold files; swept at the next start */
  }
});
api.on('exit', (code) => stop(code ?? 1));
process.once('SIGINT', () => stop(0));
process.once('SIGTERM', () => stop(0));
