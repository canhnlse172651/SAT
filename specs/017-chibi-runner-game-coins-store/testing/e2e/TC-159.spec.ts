import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { api, call, closeOpened, hvOf, newWorkspace, priceRow, rid, serverCatchUp, serverClockReset, startRun, voc30, wallet } from './helpers';

test.afterAll(closeOpened);

// SAT_QA_LOG = the hermetic server's stdout (pino JSON lines; the same Nest logger as `npm run dev`).
test('[017:NFR-9] TC-159 nhật ký có cấu trúc cho mọi thao tác, không họ tên hay email', async ({ browser }) => {
  test.setTimeout(300_000);
  const log = process.env.SAT_QA_LOG!;
  expect(log, 'SAT_QA_LOG').toBeTruthy();
  const from = readFileSync(log, 'utf8').length;
  const g = await newWorkspace(browser);
  await voc30(g.page);
  const h = await hvOf(browser, g.page);
  const page = h.page;
  try {
    await wallet(page, { balance: 1000 });
    // bắt đầu + kết thúc lượt (cộng xu)
    const r = (await startRun(page, { level: 1 })).body;
    await serverCatchUp(page, 12_000);
    await api(page, 'POST', `/api/game/runs/${r.runId}/result`, { submissionId: rid(), endedAt: new Date(Date.parse(r.startedAt) + 10_000).toISOString(), activeMs: 10_000, coins: 10, distance: 80, endReason: 'ended', answers: [] });
    // kết quả bị từ chối
    const r2 = (await startRun(page, { level: 1 })).body;
    await call(page, 'POST', `/api/game/runs/${r2.runId}/result`, { submissionId: rid(), endedAt: new Date().toISOString(), activeMs: 3_600_001, coins: 0, distance: 0, endReason: 'ended', answers: [] });
    // bắt đầu bị từ chối (429): 120 lượt trong giờ rồi một lượt nữa
    for (let k = 2; k < 120; k += 10) await Promise.all(Array.from({ length: Math.min(10, 120 - k) }, () => startRun(page, { level: 1, sound: false })));
    const over = await startRun(page, { level: 1, sound: false });
    expect(over.status).toBe(429);
    // mua, mua bị từ chối
    await api(page, 'POST', '/api/store/purchases', { itemId: 'hat:cap', price: 150, requestId: rid() });
    await call(page, 'POST', '/api/store/purchases', { itemId: 'hat:crown', price: 2000, requestId: rid() });
    // GV lưu giá, khôi phục, lưu giá bị từ chối
    let row = await priceRow(g.page, 'hat:beanie');
    await api(g.page, 'PUT', '/api/store/prices/hat:beanie', { price: 180, expectedVersion: row.version });
    row = await priceRow(g.page, 'hat:beanie');
    await api(g.page, 'POST', '/api/store/prices/hat:beanie/restore', { expectedVersion: row.version });
    await call(g.page, 'PUT', '/api/store/prices/hat:beanie', { price: 9, expectedVersion: 0 });
  } finally {
    await serverClockReset(page);
  }
  await page.waitForTimeout(1500);
  const me = await api(page, 'GET', '/api/session');
  const gvMe = await api(g.page, 'GET', '/api/session');
  const lines = readFileSync(log, 'utf8').slice(from).split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean) as Record<string, unknown>[];
  const ours = lines.filter((l) => l.workspaceId === g.workspaceId || l.workspaceId === me.workspace.id);
  const actions = ['game.run.start', 'game.run.end', 'game.run.rejected', 'game.run.start.rejected', 'store.purchase', 'store.purchase.rejected', 'store.price.save', 'store.price.restore', 'store.price.rejected'];
  const found: Record<string, unknown> = {};
  for (const a of actions) found[a] = ours.find((l) => l.action === a);
  const brief = (l: Record<string, unknown> | undefined) => {
    if (!l) return l;
    const { req, res, ...rest } = l;
    return rest;
  };
  console.log(JSON.stringify(Object.fromEntries(actions.map((a) => [a, brief(found[a] as Record<string, unknown> | undefined)])), null, 1));
  // every expectation of every action is checked, then all gaps are reported together (same expectations as before)
  const gaps: string[] = [];
  for (const a of actions) {
    const l = found[a] as Record<string, unknown> | undefined;
    if (!l) {
      gaps.push(`${a}: không có dòng log`);
      continue;
    }
    for (const f of ['time', 'userId', 'workspaceId'] as const) if (!l[f]) gaps.push(`${a}: thiếu ${f}`);
    if (!(l.result ?? l.reason)) gaps.push(`${a}: thiếu kết quả (result / reason)`);
  }
  const text = ours.map((l) => JSON.stringify(l)).join('\n');
  for (const pii of [me.user.displayName, gvMe.user.displayName, '@sat.dev']) if (text.includes(pii)) gaps.push(`log chứa "${pii}"`);
  console.log('gaps', JSON.stringify(gaps, null, 1));
  expect(gaps).toEqual([]);
});
