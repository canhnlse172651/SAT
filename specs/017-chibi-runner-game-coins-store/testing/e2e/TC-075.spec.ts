/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { api, call, closeOpened, newHv, startRun } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-8.4] TC-075 "Lịch sử xu" trả 100 giao dịch gần nhất, mới nhất trước', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page } = await newHv(browser);
  const runs: any[] = [];
  // bắt đầu lần lượt: bắt đầu song song đụng lỗi 503 của TC-061 (tranh chấp ví)
  for (let k = 0; k < 105; k++) {
    const b = await startRun(page, { mode: '3d', level: 1 });
    expect(b.status).toBe(201);
    runs.push(b.body);
  }
  await page.waitForTimeout(1200);
  for (const r of runs) {
    const res = await call(page, 'POST', `/api/game/runs/${r.runId}/result`, {
      submissionId: crypto.randomUUID(), endedAt: new Date().toISOString(), activeMs: 1000, coins: 2, distance: 8, endReason: 'ended', answers: [],
    });
    expect(res.status, JSON.stringify(res.body)).toBe(200);
  }
  const tx = await api(page, 'GET', '/api/game/transactions');
  const items = tx.items as any[];
  expect(items.length).toBe(100);
  for (const it of items) for (const f of ['at', 'kind', 'amount', 'balanceAfter']) expect(it).toHaveProperty(f);
  for (let k = 1; k < items.length; k++) expect(Date.parse(items[k - 1].at)).toBeGreaterThanOrEqual(Date.parse(items[k].at));
  expect(items[0].balanceAfter).toBe(210);
});
