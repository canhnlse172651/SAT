import { spawnSync } from 'node:child_process';
import { expect, test } from '@playwright/test';
import mongoose from 'mongoose';
import { PORT, api, call, closeOpened, gvPage, newHv, preset } from './helpers';

test.afterEach(closeOpened);

/** The in-memory MongoDB of the test server on PORT: the mongod started by the same tests/e2e/server.mjs as the API. */
function mongoUri(): string {
  if (process.env.QA_MONGO_URI) return process.env.QA_MONGO_URI;
  const ps = `
$api = (Get-NetTCPConnection -LocalPort ${PORT} -State Listen | Select-Object -First 1).OwningProcess
$parent = (Get-CimInstance Win32_Process -Filter "ProcessId=$api").ParentProcessId
$mongod = (Get-CimInstance Win32_Process -Filter "ParentProcessId=$parent" | Where-Object { $_.Name -like 'mongod*' } | Select-Object -First 1).ProcessId
(Get-NetTCPConnection -OwningProcess $mongod -State Listen | Select-Object -First 1).LocalPort`;
  const r = spawnSync('powershell', ['-NoProfile', '-Command', ps], { encoding: 'utf8' });
  const port = r.stdout.trim().split(/\s+/).pop();
  if (!port || !/^\d+$/.test(port)) throw new Error(`mongod of the test server not found: ${r.stdout} ${r.stderr}`);
  return `mongodb://127.0.0.1:${port}/sat-e2e`;
}

test('[023:AC-14.5] TC-074 a deleted HV: no more access and the daily_missions rows are purged', async ({ browser }) => {
  test.setTimeout(120_000);
  const hv = await newHv(browser);
  await preset(hv.page, ['bridge', 'temple', 'run-1'], [1, 0, 0]);
  const conn = await mongoose.createConnection(mongoUri()).asPromise();
  try {
    const rows = conn.collection('daily_missions');
    const uid = new mongoose.Types.ObjectId(hv.id);
    expect(await rows.countDocuments({ userId: uid })).toBeGreaterThan(0);
    // 1. the GV deletes the HV
    const gv = await gvPage(browser);
    const d = await call(gv.page, 'DELETE', `/api/students/${hv.id}`);
    console.log('delete', d.status, JSON.stringify(d.body));
    expect(d.status).toBeLessThan(300);
    // 2. the HV has no access any more
    const r = await call(hv.page, 'GET', '/api/missions/today');
    expect(r.status).toBe(401);
    // the purge (within 24 h; here as soon as the deletion is processed)
    await expect.poll(async () => rows.countDocuments({ userId: uid }), { timeout: 30_000 }).toBe(0);
    await api(gv.page, 'GET', '/api/session');
  } finally {
    await conn.close();
  }
});
