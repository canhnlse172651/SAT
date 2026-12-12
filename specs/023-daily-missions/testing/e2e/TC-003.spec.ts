import { expect, test } from '@playwright/test';
import { call, closeOpened, evidence, gvPage } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-1.3] TC-003 GV: /api/missions/* answer the uniform 404 NOT_FOUND, /giai-tri shows A05', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const day = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
  const reads = [
    await call(page, 'GET', '/api/missions/today'),
    await call(page, 'POST', '/api/missions/claims', { day, slot: 'easy' }),
    await call(page, 'POST', '/api/missions/events', { kind: 'place', place: 'bridge' }),
  ];
  // the uniform 404 of a route the GV may not see (HV-only 017 wallet) = A05's answer
  const missing = await call(page, 'GET', '/api/game');
  console.log(JSON.stringify(reads), JSON.stringify(missing));
  for (const r of reads) {
    expect(r.status, JSON.stringify(r.body)).toBe(404);
    expect(r.body.error.code).toBe('NOT_FOUND');
    expect(r.body.error.message).toBe(missing.body.error.message);
    expect(JSON.stringify(r.body)).not.toMatch(/missions|progress/);
  }
  await page.goto('/giai-tri');
  await expect(page.getByText('Không tìm thấy nội dung bạn yêu cầu.')).toBeVisible({ timeout: 15_000 });
  await evidence(page, 'TC-003', 1);
});
