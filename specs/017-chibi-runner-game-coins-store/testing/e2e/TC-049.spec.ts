/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, type Page } from '@playwright/test';
import { api, call, closeOpened, newHv, serverCatchUp, serverClockReset, startRun, wallet } from './helpers';

test.afterAll(closeOpened);

async function run3d(page: Page, activeMs: number, coins: number) {
  const r = await startRun(page, { mode: '3d', level: 1 });
  expect(r.status).toBe(201);
  await serverCatchUp(page, activeMs + 2000);
  const res = await call(page, 'POST', `/api/game/runs/${r.body.runId}/result`, {
    submissionId: crypto.randomUUID(),
    endedAt: new Date(Date.parse(r.body.startedAt) + activeMs).toISOString(),
    activeMs,
    coins,
    distance: 10,
    endReason: 'ended',
    answers: [],
  });
  return { start: r.body, res };
}

test('[017:AC-7.2] TC-049 giới hạn 300 xu theo ngày VN của lúc kết thúc lượt', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  try {
    await wallet(page, { earnedToday: 290 });
    // 1. 72 xu → được cộng 10 (tới 300)
    const a = await run3d(page, 36_000, 72);
    expect(a.res.status, JSON.stringify(a.res.body)).toBe(200);
    expect(a.res.body.credited).toBe(10);
    expect(a.res.body.wallet.earnedToday).toBe(300);
    // 2. 23:59:30 VN hôm nay
    const now = Date.parse(a.start.startedAt) + 38_000;
    const vnMidnightNext = (() => {
      const vn = new Date(now + 7 * 3600_000);
      return Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + 1) - 7 * 3600_000;
    })();
    await api(page, 'POST', '/api/dev/clock', { advanceMs: vnMidnightNext - 30_000 - now - 1000 });
    const b = await run3d(page, 10_000, 20);
    expect(b.res.status, JSON.stringify(b.res.body)).toBe(200);
    expect(Date.parse(b.res.body.endedAt ?? b.start.startedAt)).toBeLessThan(vnMidnightNext);
    expect(b.res.body.credited).toBe(0);
    // 3. qua 00:00 VN ngày hôm sau
    await api(page, 'POST', '/api/dev/clock', { advanceMs: 30_000 });
    const c = await run3d(page, 10_000, 20);
    expect(Date.parse(c.start.startedAt)).toBeGreaterThanOrEqual(vnMidnightNext);
    expect(c.res.status, JSON.stringify(c.res.body)).toBe(200);
    expect(c.res.body.credited).toBe(20);
    expect(c.res.body.wallet.earnedToday).toBe(20);
  } finally {
    await serverClockReset(page);
  }
});
