/* eslint-disable @typescript-eslint/no-explicit-any -- log lines are untyped JSON */
import { type ChildProcess, spawn, spawnSync } from 'node:child_process';
import { createWriteStream, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { type APIRequestContext, expect, request, test } from '@playwright/test';
import { MongoMemoryServer } from 'mongodb-memory-server';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..', '..');
const PORT = 4291;
const ORIGIN = `http://127.0.0.1:${PORT}`;

// Precondition of the test case: a test server (the hermetic e2e set-up: production build + in-memory MongoDB + dev seed)
// whose log goes to a file. tests/e2e/server.mjs pins LOG_LEVEL=warn, so this script starts the same pieces itself with
// LOG_LEVEL=info on port 4291 and writes the API's stdout to <run>/server-log.jsonl.
let mongo: MongoMemoryServer;
let api: ChildProcess;
let logFile: string;

test.beforeAll(async () => {
  test.setTimeout(180_000);
  const dir = process.env.QA_SHOTS ? join(process.env.QA_SHOTS, '..') : (process.env.SAT_MODULE_RUN_DIR ?? join(ROOT, 'test-results'));
  mkdirSync(dir, { recursive: true });
  logFile = join(dir, 'server-log.jsonl');
  mongo = await MongoMemoryServer.create();
  const env = {
    ...process.env,
    NODE_ENV: 'test',
    PORT: String(PORT),
    APP_ORIGIN: ORIGIN,
    MONGODB_URI: mongo.getUri('sat-e2e-log'),
    WEB_DIST_DIR: 'apps/web/dist',
    LOG_LEVEL: 'info',
  };
  const seeded = spawnSync(process.execPath, ['apps/api/dist/seed.js'], { cwd: ROOT, env, encoding: 'utf8' });
  expect(seeded.status, seeded.stderr).toBe(0);
  api = spawn(process.execPath, ['apps/api/dist/main.js'], { cwd: ROOT, env });
  const out = createWriteStream(logFile);
  api.stdout!.pipe(out);
  api.stderr!.pipe(out);
  const t0 = Date.now();
  for (;;) {
    const ok = await fetch(`${ORIGIN}/api/ready`).then((r) => r.ok).catch(() => false);
    if (ok) break;
    if (Date.now() - t0 > 60_000) throw new Error('log server did not start');
    await new Promise((r) => setTimeout(r, 500));
  }
});
test.afterAll(async () => {
  api?.kill();
  await mongo?.stop();
});

async function ctx(): Promise<APIRequestContext> {
  return request.newContext({ baseURL: ORIGIN, extraHTTPHeaders: { Origin: ORIGIN } });
}
async function call(c: APIRequestContext, method: string, path: string, data?: unknown) {
  const r = await c.fetch(path, { method, data });
  const t = await r.text();
  return { status: r.status(), body: t ? JSON.parse(t) : null };
}
async function newHv(): Promise<{ c: APIRequestContext; id: string }> {
  const gv = await ctx();
  expect((await call(gv, 'POST', '/api/dev/session', { role: 'GV' })).status).toBe(201);
  const s = await call(gv, 'POST', '/api/students', { displayName: `HV Log ${Date.now()}`, email: `hv+log${Date.now()}@sat.dev` });
  await call(gv, 'POST', `/api/students/${s.body.id}/activate`);
  await gv.dispose();
  const c = await ctx();
  expect((await call(c, 'POST', '/api/dev/session', { role: 'HV', userId: s.body.id })).status).toBe(201);
  return { c, id: s.body.id };
}

test('[023:NFR-10] TC-105 missions.pick / progress / claim / expired log lines with time, HV id, workspace, day — no names or emails', async () => {
  test.setTimeout(240_000);
  // As TC-005: a new HV with 150 xu reads today's missions (pick); a 2nd HV with 5 xu (skipped: lucky, quiz).
  const a = await newHv();
  await call(a.c, 'POST', '/api/dev/game/wallet', { balance: 150, earnedToday: 0 });
  const a2 = await newHv();
  await call(a2.c, 'POST', '/api/dev/game/wallet', { balance: 5, earnedToday: 0 });
  expect((await call(a2.c, 'GET', '/api/missions/today')).status).toBe(200);
  expect((await call(a.c, 'GET', '/api/missions/today')).status).toBe(200);
  // As TC-100: "Hoàn thành chủ đề Sân bay" — airport stage 1 (counted), a station stage (not counted), stages 2 – 4.
  const b = await newHv();
  expect((await call(b.c, 'POST', '/api/dev/missions', { ids: ['topic@san-bay', 'temple', 'run-1'], boxSeen: true })).status).toBe(200);
  const run = crypto.randomUUID();
  await call(b.c, 'POST', '/api/conversation/story/stages', { topic: 'san-bay', runId: run, stage: 1, mistakes: 0 });
  await call(b.c, 'POST', '/api/conversation/story/stages', { topic: 'ga-tau-san-bay', runId: crypto.randomUUID(), stage: 1, mistakes: 0 });
  for (const s of [2, 3, 4]) await call(b.c, 'POST', '/api/conversation/story/stages', { topic: 'san-bay', runId: run, stage: s, mistakes: 0 });
  const tb = (await call(b.c, 'GET', '/api/missions/today')).body;
  expect(tb.missions.find((m: any) => m.id === 'topic@san-bay').state).toBe('done');
  // As TC-108: a prayer and an offering counted for "Cầu nguyện và cúng dường ở Chùa".
  await call(b.c, 'POST', '/api/dev/game/wallet', { balance: 100 });
  expect((await call(b.c, 'POST', '/api/temple/prayers', { requestId: crypto.randomUUID(), text: 'Cầu cho kỳ thi HSK thuận lợi' })).status).toBe(201);
  expect((await call(b.c, 'POST', '/api/temple/offerings', { requestId: crypto.randomUUID(), amount: 10 })).status).toBeLessThan(300);
  // As TC-042: claim the "Chủ đề" reward.
  expect((await call(b.c, 'POST', '/api/missions/claims', { day: tb.day, slot: 'easy' })).status).toBe(200);
  // As TC-050: past 00:00 VN, the old day's claim is refused and the unclaimed rewards expire.
  const now = new Date(tb.now);
  const vn = new Date(now.getTime() + 7 * 3600_000);
  const midnight = Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + 1) - 7 * 3600_000;
  await call(b.c, 'POST', '/api/dev/clock', { advanceMs: midnight - now.getTime() + 3000 });
  const refused = await call(b.c, 'POST', '/api/missions/claims', { day: tb.day, slot: 'medium' });
  expect(refused.status).toBe(409);
  await call(b.c, 'GET', '/api/missions/today');
  await call(b.c, 'DELETE', '/api/dev/clock');
  await new Promise((r) => setTimeout(r, 1500));

  // 1. Read the missions.* lines.
  const lines = readFileSync(logFile, 'utf8')
    .split('\n')
    .filter((l) => l.startsWith('{'))
    .map((l) => JSON.parse(l))
    .filter((j) => typeof j.action === 'string' && j.action.startsWith('missions.'));
  const by = (a: string) => lines.filter((l) => l.action === a);
  console.log(lines.map((l) => JSON.stringify(l)).join('\n'));
  for (const a of ['missions.pick', 'missions.progress', 'missions.claim', 'missions.expired']) expect(by(a).length, a).toBeGreaterThan(0);
  const pick = by('missions.pick').find((l) => l.userId === a.id)!;
  expect(pick, 'pick of the TC-005 HV').toBeTruthy();
  expect(pick.missions, 'the 3 missions').toHaveLength(3);
  expect(pick.missions[0], 'the topic fixed for slot 1').toMatch(/^topic@/);
  expect(pick.round, 'round = topics dealt in the round').toBe(1);
  expect(pick.skipped, 'nothing skipped at 150 xu').toEqual([]);
  const pick2 = by('missions.pick').find((l) => l.userId === a2.id)!;
  expect(pick2.skipped, 'skipped at 5 xu').toEqual(expect.arrayContaining(['quiz', 'lucky']));
  const prog = by('missions.progress').filter((l) => l.userId === b.id);
  // each Sân bay stage counted for "Hoàn thành chủ đề Sân bay" with its progress a/b; the Ga tàu stage not counted, with the reason
  const airport = prog.filter((l) => l.topic === 'san-bay');
  expect(airport.map((l) => [l.stage, l.mission, l.counted, l.progress, l.target]), 'Sân bay stages counted a/4').toEqual([
    [1, 'topic@san-bay', true, 1, 4],
    [2, 'topic@san-bay', true, 2, 4],
    [3, 'topic@san-bay', true, 3, 4],
    [4, 'topic@san-bay', true, 4, 4],
  ]);
  const station = prog.filter((l) => l.topic === 'ga-tau-san-bay');
  expect(station.length, 'a Ga tàu stage line').toBe(1);
  expect(station[0], 'Ga tàu stage not counted and why').toMatchObject({ stage: 1, mission: 'topic@san-bay', counted: false });
  expect(String(station[0].reason), 'reason').toMatch(/\w+/);
  const temple = prog.filter((l) => l.event === 'prayer' || l.event === 'offering');
  console.log('temple lines', JSON.stringify(temple));
  expect(temple.map((l) => l.event), 'prayer and offering counted').toEqual(['prayer', 'offering']);
  for (const l of temple) expect(JSON.stringify(l.completed ?? l.progress ?? l.counted), 'counted').toBeTruthy();
  expect(by('missions.claim').some((l) => l.userId === b.id && /\d/.test(String(l.amount ?? l.xu)) && l.result), 'claim: xu and result').toBe(true);
  for (const l of lines) {
    expect(l.time, `time ${JSON.stringify(l)}`).toBeTruthy();
    expect(l.userId, `HV id ${JSON.stringify(l)}`).toBeTruthy();
    expect(l.workspaceId, `workspace ${JSON.stringify(l)}`).toBeTruthy();
    expect(l.day, `day ${JSON.stringify(l)}`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(JSON.stringify(l), 'no email / name').not.toMatch(/@sat\.dev|HV Log|Học viên/);
  }
});
