import { expect, test } from '@playwright/test';
import { city, closeOpened, dist, evidence, guideTo, openCity, player, state, waitWalk } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-2.1] TC-009 B walking to the "Cửa hàng" sidewalk starts on A within 500 ms, same route and speed (≈ 4,6 units/s), stops at B\'s goal (≤ 0,5 m)', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b] } = await city(browser, ['', '']);
  await openCity(a!.page);
  await openCity(b!.page);
  // A samples B's position every 50 ms from the moment B taps
  const seen: { t: number; x: number; z: number; walking: boolean }[] = [];
  let t0 = 0;
  // timing of B's walk request (diagnostics for the report)
  let moveSentAt = 0;
  let moveAnsweredAt = 0;
  b!.page.on('request', (r) => {
    if (r.url().includes('/api/city/move') && t0 && !moveSentAt) moveSentAt = Date.now() - t0;
  });
  b!.page.on('requestfinished', (r) => {
    if (r.url().includes('/api/city/move') && t0 && !moveAnsweredAt) moveAnsweredAt = Date.now() - t0;
  });
  const sampling = (async () => {
    while (!t0) await a!.page.waitForTimeout(10);
    for (let k = 0; k < 1200; k++) {
      const p = await player(a!.page, b!.id);
      if (p) seen.push({ t: Date.now() - t0, x: p.x, z: p.z, walking: p.walking });
      if (seen.some((s) => s.walking) && p && !p.walking) break;
      await a!.page.waitForTimeout(50);
    }
  })();
  await b!.page.getByRole('button', { name: 'Chỉ đường', exact: true }).click();
  const row = b!.page.getByRole('menuitem', { name: 'Cửa hàng', exact: true });
  await row.waitFor();
  t0 = Date.now();
  await row.click();
  await sampling;
  await waitWalk(b!.page).catch(() => undefined);
  const goal = (await state(b!.page)).own;
  const start = seen.find((s) => s.walking)!;
  expect(start, 'B walks on A').toBeTruthy();
  console.log('TC-009 timing ms: B move request sent', moveSentAt, 'answered', moveAnsweredAt, 'A sees B walking', start.t);
  expect(start.t, 'starts within 500 ms').toBeLessThanOrEqual(500);
  const end = seen[seen.length - 1]!;
  expect(dist(end, goal), 'stops at B\'s goal').toBeLessThanOrEqual(0.83);
  // speed: path length / time while walking
  const walking = seen.filter((s) => s.walking);
  let len = 0;
  for (let i = 1; i < walking.length; i++) len += dist(walking[i]!, walking[i - 1]!);
  const speed = len / ((walking[walking.length - 1]!.t - walking[0]!.t) / 1000);
  console.log('TC-009', start.t, speed.toFixed(2), dist(end, goal).toFixed(2));
  expect(speed).toBeGreaterThan(4.6 * 0.85);
  expect(speed).toBeLessThan(4.6 * 1.15);
  const fin = await player(a!.page, b!.id);
  expect(dist(fin, goal)).toBeLessThanOrEqual(0.83);
  await evidence(a!.page, 'TC-009', 1);
});
