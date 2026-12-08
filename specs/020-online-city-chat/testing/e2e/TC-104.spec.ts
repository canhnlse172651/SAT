import { expect, test } from '@playwright/test';
import { HD, city, closeOpened, dist, evidence, guideTo, openCity, player, state, village, waitWalk } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-2.5] TC-104 on a slowed device (CPU ×6, adaptive quality — V26-99) B still walks smoothly on A (≥ 5 intermediate points, ≈ 4,6 units/s, stops at the goal) and S26\'s water / trees / flags keep moving; with reduced motion B is at the goal at once', async ({ browser }) => {
  test.setTimeout(300_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích'], [{ viewport: HD }, { viewport: HD }]);
  await openCity(a!.page);
  await openCity(b!.page);
  const cdp = await a!.ctx.newCDPSession(a!.page);
  // V26-99: CPU throttled like the "low" perf profile (rate 6) for ≥ 10 s before step 1 — S26 lowers its quality, never goes still
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  await a!.page.waitForTimeout(12_000);
  console.log('TC-104 village', JSON.stringify({ scene: (await village(a!.page)).scene, fps: (await village(a!.page)).fps, motion: (await village(a!.page)).motion }));
  // 1 – 2. B walks ≥ 15 m (to "Cửa hàng"), A samples every 200 ms
  const start = (await state(b!.page)).own;
  await guideTo(b!.page, 'Chùa');
  const seen: any[] = [];
  const decor: { scene: string; motion: number }[] = [];
  const t0 = Date.now();
  for (let k = 0; k < 600; k++) {
    const p = await player(a!.page, b!.id);
    if (p) seen.push({ ...p, t: Date.now() - t0 });
    if (k % 5 === 0) {
      const v = await village(a!.page);
      decor.push({ scene: v.scene, motion: v.motion });
    }
    if (seen.some((s) => s.walking) && p && !p.walking) break;
    await a!.page.waitForTimeout(200);
  }
  await waitWalk(b!.page).catch(() => undefined);
  const goal = (await state(b!.page)).own;
  console.log('TC-104 walk m', (dist(start, goal) / 1.656).toFixed(1), 'samples', seen.length);
  expect(dist(start, goal) / 1.656).toBeGreaterThanOrEqual(15);
  const mid = seen.filter((s) => dist(s, start) > 0.3 && dist(s, goal) > 0.3);
  expect(new Set(mid.map((s) => `${s.sx},${s.sy}`)).size, 'drawn intermediate points').toBeGreaterThanOrEqual(5);
  expect(mid.every((s) => s.walking)).toBe(true);
  const w = seen.filter((s) => s.walking);
  let len = 0;
  for (let i = 1; i < w.length; i++) len += dist(w[i]!, w[i - 1]!);
  const speed = len / ((w.at(-1)!.t - w[0]!.t) / 1000);
  console.log('TC-104 speed', speed.toFixed(2));
  expect(speed).toBeGreaterThan(4.6 * 0.8);
  expect(speed).toBeLessThan(4.6 * 1.2);
  expect(dist(seen.at(-1)!, goal)).toBeLessThanOrEqual(0.83);
  console.log('TC-104 decor', JSON.stringify(decor));
  expect(decor.every((d) => d.scene !== 'still'), 'S26 never goes still on the slowed device').toBe(true);
  expect(decor.filter((d) => d.motion > 0).length, 'decorative motion keeps running (motion > 0)').toBeGreaterThanOrEqual(Math.ceil(decor.length * 0.8));
  await evidence(a!.page, 'TC-104', 1);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  // 3. reduced motion on A: drawn at the goal at once
  await a!.page.emulateMedia({ reducedMotion: 'reduce' });
  await a!.page.waitForTimeout(1000);
  await guideTo(b!.page, 'Công viên', 'Chòi nghỉ mát');
  await expect.poll(async () => {
    const p = await player(a!.page, b!.id);
    return p && p.x !== goal.x;
  }, { timeout: 3000, intervals: [50] }).toBe(true);
  await a!.page.waitForTimeout(300);
  const first = await player(a!.page, b!.id);
  await waitWalk(b!.page);
  await a!.page.waitForTimeout(500);
  const end = await player(a!.page, b!.id);
  expect(first.sx).not.toBeNull();
  expect(Math.hypot(first.sx - end.sx, first.sy - end.sy), 'drawn at the goal at once').toBeLessThanOrEqual(4);
});
