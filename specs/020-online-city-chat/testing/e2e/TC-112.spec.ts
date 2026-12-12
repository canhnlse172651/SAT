import { expect, test } from '@playwright/test';
import { call, city, closeOpened, evidence, openCity, state } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-9.7] TC-112 reconnect attempts back off ≈ 1 s, 2 s, then 3 s (± 30 %, jittered, never > 4,5 s); after a connection shorter than 60 s the next loss continues from the reached pause', async ({ browser }) => {
  test.setTimeout(240_000);
  const { hvs: [a] } = await city(browser, ['Trần An']);
  await openCity(a!.page);
  await a!.page.waitForTimeout(61_000); // connected ≥ 60 s
  const attempts: number[] = [];
  a!.page.on('request', (r) => {
    if (r.url().includes('/api/city/stream')) attempts.push(Date.now());
  });
  // 1. block the stream and drop the open one
  await a!.page.route('**/api/city/stream*', (r) => r.abort());
  const t0 = Date.now();
  await call(a!.page, 'POST', '/api/dev/city/drop');
  // 2. 25 s of attempts
  await a!.page.waitForTimeout(25_000);
  // the pauses count from the loss: the dropped stream is the last attempt before the first pause (drop → 1st try ≈ 1 s,
  // 1st → 2nd ≈ 2 s, then ≈ 3 s each)
  const run1 = [t0, ...attempts.filter((t) => t >= t0)];
  const gaps1 = run1.slice(1).map((t, i) => t - run1[i]!);
  console.log('TC-112 run 1: pauses from the loss', JSON.stringify(gaps1));
  expect(gaps1.length, 'attempts in 25 s').toBeGreaterThanOrEqual(5);
  const want = (i: number) => (i === 0 ? 1000 : i === 1 ? 2000 : 3000);
  gaps1.forEach((g, i) => {
    expect(g, `gap ${i + 1} ≈ ${want(i)} ms ± 30 %`).toBeGreaterThanOrEqual(want(i) * 0.7);
    expect(g, `gap ${i + 1} ≈ ${want(i)} ms ± 30 %`).toBeLessThanOrEqual(Math.min(want(i) * 1.3, 4500));
  });
  const later = gaps1.slice(2);
  expect(Math.max(...later) - Math.min(...later), 'the 3 s pauses are jittered (not identical)').toBeGreaterThan(30);
  await evidence(a!.page, 'TC-112', 1);
  // 3. unblock, wait for the reconnection, then lose it again at once (connected < 60 s)
  await a!.page.unroute('**/api/city/stream*');
  await expect.poll(async () => (await state(a!.page)).connection, { timeout: 15_000 }).toBe('online');
  await a!.page.route('**/api/city/stream*', (r) => r.abort());
  const t1 = Date.now();
  await call(a!.page, 'POST', '/api/dev/city/drop');
  await a!.page.waitForTimeout(6000);
  const run2 = [t1, ...attempts.filter((t) => t >= t1)];
  const gaps2 = run2.slice(1).map((t, i) => t - run2[i]!);
  console.log('TC-112 run 2: pauses from the loss', JSON.stringify(gaps2));
  expect(gaps2.length, 'attempts in 6 s').toBeGreaterThanOrEqual(1);
  expect(gaps2[0]!, 'continues from the reached pause (not 1 s)').toBeGreaterThan(1300);
  for (const g of gaps2) expect(g, 'still ≤ 4 s').toBeLessThanOrEqual(4000 * 1.0 + 500);
  await a!.page.unroute('**/api/city/stream*');
});
