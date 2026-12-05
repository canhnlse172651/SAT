/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Page, expect, test } from '@playwright/test';
import { HD, bodyPoint, call, bringIntoView, closeExtra, closeOpened, evidence, guideTo, newHv, openMap, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

/** Samples the chibi until it stops; returns the samples (with times) and the mean speed in map metres / s. */
async function walk(page: Page, start: () => Promise<void>) {
  await start();
  const s: any[] = [];
  const t0 = Date.now();
  let started = false;
  while (Date.now() - t0 < 120_000) {
    const v = await village(page);
    s.push({ t: Date.now() - t0, ...v.player });
    if (v.player.walking) started = true;
    if (started && !v.player.walking) break;
    await page.waitForTimeout(100);
  }
  const w = s.filter((p) => p.walking);
  let d = 0;
  for (let i = 1; i < w.length; i++) d += Math.hypot(w[i].x - w[i - 1].x, w[i].z - w[i - 1].z);
  // speed = the walked path's length over the time from the tap to the first read after it stopped (same latency in both runs)
  const path = (await village(page)).path?.length ?? d;
  const stopT = s.at(-1).t;
  const speed = stopT > 0 ? path / (stopT / 1000) : 0;
  return { s, w, speed, places: new Set(w.map((p) => `${p.x},${p.z}`)).size, maxStep: Math.max(0, ...w.slice(1).map((p, i) => Math.hypot(p.x - w[i].x, p.z - w[i].z))) };
}

test('[019:AC-11.6] TC-054 a slow device: decoration stops, the chibi still walks; the icon drawing never marks the map slow', async ({ browser }) => {
  test.setTimeout(600000);
  const { page } = await newHv(browser, { viewport: HD });
  // precondition: no other chibi moving in the city (020 bots of earlier cases removed)
  await call(page, 'DELETE', '/api/dev/city/bots');
  await openMap(page);
  // baseline speed on a normal device
  const base = await walk(page, () => guideTo(page, 'Cửa hàng'));
  console.log(`[TC-054] normal speed ${base.speed.toFixed(2)} m/s`);
  await guideTo(page, 'Công viên', 'Quảng trường');
  await expect.poll(async () => { const v = await village(page); return v.goal === null && !v.player.walking && Math.hypot(v.player.x, v.player.z - 2.5) < 0.4; }, { timeout: 60_000 }).toBe(true);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 30 });
  // 1.
  await expect.poll(async () => (await village(page)).scene, { timeout: 180_000, intervals: [1000] }).toBe('still');
  await page.waitForTimeout(2000);
  const clip = { x: 0, y: 70, width: HD.width, height: HD.height - 160 };
  const a = await page.screenshot({ clip });
  await page.waitForTimeout(1000);
  const b = await page.screenshot({ clip });
  await evidence(page, 'TC-054', 'still');
  expect(a.equals(b), '1: two pictures 1 s apart are the same (decoration stopped)').toBe(true);
  await expect(page.getByRole('alert')).toHaveCount(0);
  // 2. the far sidewalk
  const w2 = await walk(page, async () => { const p = (await village(page)).spots.farSidewalk as [number, number]; await page.mouse.click(p[0], p[1]); });
  // 3. "Khu trò chơi"
  const w3 = await walk(page, () => guideTo(page, 'Khu trò chơi'));
  for (const [n, w] of [['2 far sidewalk', w2], ['3 Khu trò chơi', w3]] as [string, any][]) {
    console.log(`[TC-054] ${n}: ${w.w.length} walking reads, ${w.places} places, max step ${w.maxStep.toFixed(2)} m, speed ${w.speed.toFixed(2)} m/s`);
    expect(w.w.length, `${n}: ≥ 3 walking reads`).toBeGreaterThanOrEqual(3);
    expect(w.places, `${n}: at different places`).toBeGreaterThanOrEqual(3);
    expect(Math.abs(w.speed - base.speed) / base.speed, `${n}: the normal walking speed`).toBeLessThanOrEqual(0.15);
  }
  // 4. the "Cửa hàng" building
  await bringIntoView(page, 'store');
  const [sx, sy] = await bodyPoint(page, 'store');
  const w4 = await walk(page, () => page.mouse.click(sx, sy));
  console.log(`[TC-054] 4: ${w4.w.length} walking reads`);
  await expect(page).toHaveURL(/\/tu-hoc\/cua-hang/, { timeout: 60_000 });
  // 5. a normal CPU again, S26 reopened: the first 5 s stay "3d"
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await page.goto('/giai-tri');
  await expect.poll(async () => (await village(page).catch(() => ({}))).scene ?? 'loading', { timeout: 60_000, intervals: [100] }).not.toBe('loading');
  const scenes: string[] = [];
  const iconsSeen: number[] = [];
  const t5 = Date.now();
  while (Date.now() - t5 < 5000) {
    const v = await village(page);
    scenes.push(v.scene);
    iconsSeen.push(v.icons);
    await page.waitForTimeout(100);
  }
  console.log(`[TC-054] 5: scenes ${[...new Set(scenes)].join(',')}, icons ${iconsSeen[0]} → ${iconsSeen.at(-1)}`);
  expect(iconsSeen[0], '5: read while the icons were still being drawn').toBeLessThan(20);
  expect([...new Set(scenes)], '5: scene stays 3d').toEqual(['3d']);
});
