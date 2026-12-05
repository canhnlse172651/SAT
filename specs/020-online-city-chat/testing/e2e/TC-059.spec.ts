import { expect, test } from '@playwright/test';
import { city, closeOpened, goOffline, openCity } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-9.2] TC-059 while the connection is lost the page tries /api/city/stream at least every 5 s, without a reload', async ({ browser }) => {
  test.setTimeout(150_000);
  const { hvs: [a] } = await city(browser, ['Trần An']);
  await openCity(a!.page);
  const tries: number[] = [];
  let loads = 0;
  a!.page.on('request', (r) => {
    if (r.url().includes('/api/city/stream')) tries.push(Date.now());
  });
  a!.page.on('load', () => loads++);
  await goOffline(a!);
  const t0 = Date.now();
  await a!.page.waitForTimeout(20_000);
  const rel = tries.filter((t) => t >= t0).map((t) => t - t0);
  console.log('TC-059 tries', rel.join(','));
  const marks = [0, ...rel, 20_000];
  let gap = 0;
  for (let i = 1; i < marks.length; i++) gap = Math.max(gap, marks[i]! - marks[i - 1]!);
  expect(rel.length).toBeGreaterThanOrEqual(4);
  expect(gap, 'largest gap between attempts').toBeLessThanOrEqual(5000);
  expect(loads).toBe(0);
  await a!.ctx.setOffline(false);
});
