import { expect, test } from '@playwright/test';
import { api, call, closeOpened, gv, newHv, serverCatchUp, serverClockReset, startRun } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-7.8] TC-057 không có đường nào cộng / trừ / tặng xu ngoài lượt chơi và mua', async ({ browser }) => {
  test.setTimeout(60_000);
  const h = await newHv(browser);
  const g = await gv(browser);
  const routes: [string, string, unknown][] = [
    ['POST', '/api/game/wallet', { balance: 9999 }],
    ['POST', '/api/store/refunds', { itemId: 'hat:cap' }],
    ['POST', '/api/store/gifts', { to: h.id, amount: 100 }],
    ['POST', '/api/game/transfer', { to: h.id, amount: 100 }],
    ['PUT', '/api/game/wallet', { balance: 9999 }],
  ];
  try {
    const w0 = (await api(h.page, 'GET', '/api/game')).wallet;
    for (const page of [h.page, g.page])
      for (const [m, p, d] of routes) expect((await call(page, m, p, d)).status, `${m} ${p}`).toBe(404);
    expect((await api(h.page, 'GET', '/api/game')).wallet).toEqual(w0);
    // 3. lần nộp thứ hai của cùng lượt với phần thưởng khác
    const r = await startRun(h.page, { mode: '3d', level: 1 });
    await serverCatchUp(h.page, 12_000);
    const body = (coins: number) => ({
      submissionId: crypto.randomUUID(),
      endedAt: new Date(Date.parse(r.body.startedAt) + 10_000).toISOString(),
      activeMs: 10_000, coins, distance: 60, endReason: 'ended', answers: [],
    });
    expect((await call(h.page, 'POST', `/api/game/runs/${r.body.runId}/result`, body(5))).status).toBe(200);
    const w1 = (await api(h.page, 'GET', '/api/game')).wallet;
    expect(w1.balance).toBe(w0.balance + 5);
    expect((await call(h.page, 'POST', `/api/game/runs/${r.body.runId}/result`, body(20))).status).toBe(422);
    expect((await api(h.page, 'GET', '/api/game')).wallet).toEqual(w1);
  } finally {
    await serverClockReset(h.page);
  }
});
