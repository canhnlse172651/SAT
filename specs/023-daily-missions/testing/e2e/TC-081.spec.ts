import { expect, test } from '@playwright/test';
import { call, closeOpened, newHv, preset, reqId, today } from './helpers';

test.afterEach(closeOpened);

const p95 = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.ceil(xs.length * 0.95) - 1]!;

test('[023:NFR-2] TC-081 20 HVs at once (reduced): progress visible ≤ 3 s p95, claims ≤ 1 s p95', async ({ browser }) => {
  test.setTimeout(300_000);
  const hvs = [];
  for (let i = 0; i < 20; i++) {
    const hv = await newHv(browser);
    await preset(hv.page, ['topic@nha-hang', 'temple-pray', 'run-1']);
    hvs.push(hv);
  }
  // 1. each records an activity (a prayer) and polls until GET shows the progress
  const seen = await Promise.all(
    hvs.map(async ({ page }) => {
      const t0 = Date.now();
      const r = await call(page, 'POST', '/api/temple/prayers', { requestId: reqId(), text: 'Cầu cho kỳ thi HSK thuận lợi' });
      expect(r.status).toBe(201);
      for (;;) {
        const t = await today(page);
        if (t.missions[1].progress === 1) return Date.now() - t0;
        if (Date.now() - t0 > 10_000) return Infinity;
      }
    }),
  );
  // 2. each claims the reward
  const claims = await Promise.all(
    hvs.map(async ({ page }) => {
      const day = (await today(page)).day;
      const t0 = Date.now();
      const r = await call(page, 'POST', '/api/missions/claims', { day, slot: 'medium' });
      expect(r.status).toBe(200);
      return Date.now() - t0;
    }),
  );
  console.log('progress ms', seen.join(','), 'p95', p95(seen), '| claims ms', claims.join(','), 'p95', p95(claims));
  expect(p95(seen)).toBeLessThanOrEqual(3000);
  expect(p95(claims)).toBeLessThanOrEqual(1000);
});
