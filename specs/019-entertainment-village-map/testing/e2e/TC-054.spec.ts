/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Page, expect, test } from '@playwright/test';
import {
  PHONE, bodyPoint, bringIntoView, call, closeExtra, closeOpened, evidence, guideTo, newHv, openMap, renderScale, shotDir, spotInView, village,
} from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

/** Samples the chibi every 100 ms until it stops; returns the walking samples, distinct places, max step and speed. */
async function walk(page: Page, start: () => Promise<void>) {
  await page.evaluate(() => {
    const w = window as any;
    w.__walk = [];
    w.__walkObs?.disconnect();
    const el = document.querySelector('[data-village]')!;
    w.__walkObs = new MutationObserver(() => {
      try {
        const v = JSON.parse(el.getAttribute('data-village') ?? '{}');
        if (v.player) w.__walk.push({ x: v.player.x, z: v.player.z, walking: v.player.walking });
      } catch { /* mid-write */ }
    });
    w.__walkObs.observe(el, { attributes: true, attributeFilter: ['data-village'] });
  });
  await start();
  const s: any[] = [];
  const t0 = Date.now();
  let started = false;
  while (Date.now() - t0 < 120_000) {
    const v = await village(page);
    s.push({ t: Date.now() - t0, ...v.player, scene: v.scene });
    if (v.player.walking) started = true;
    if (started && !v.player.walking) break;
    await page.waitForTimeout(100);
  }
  const w0 = s.filter((p) => p.walking);
  const writes: any[] = await page.evaluate(() => (window as any).__walk);
  // every published state while walking (the page writes it every 150 ms) — more than the test's own reads under a slow CPU
  const w = writes.filter((p) => p.walking).length >= w0.length ? writes.filter((p) => p.walking) : w0;
  const path = (await village(page)).path?.length ?? 0;
  const firstW = w[0]?.t ?? 0;
  const stopT = s.at(-1).t;
  return {
    walking: w.length,
    places: new Set(w.map((p) => `${p.x},${p.z}`)).size,
    maxStep: Math.max(0, ...w.slice(1).map((p, i) => Math.hypot(p.x - w[i].x, p.z - w[i].z))),
    path,
    speed: stopT > firstW ? path / ((stopT - firstW) / 1000) : 0,
    scenes: [...new Set(s.map((p) => p.scene))],
  };
}

const notices = (page: Page) => page.locator('.village-soon, [class*="toast"]:not(:empty)').count();

test('[019:AC-11.6] TC-054 a slow device: quality steps down (2 → 1,5 → 1,25 → 1), never "still"; the chibi walks; quality comes back', async ({ browser }) => {
  test.setTimeout(900_000);
  const { ctx, page } = await newHv(browser, { viewport: PHONE, deviceScaleFactor: 2 });
  await call(page, 'DELETE', '/api/dev/city/bots');
  await openMap(page);
  // 1. no CPU limit
  await page.waitForTimeout(3000);
  const s1 = { scale: await renderScale(page), scene: (await village(page)).scene };
  console.log('[TC-054] step 1', JSON.stringify(s1));
  // 2. CPU limit; every second for 30 s
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 25 });
  const s2: { t: number; scale: number; scene: string; fps: number }[] = [];
  const t0 = Date.now();
  let noticeSeen = 0;
  while (Date.now() - t0 < 30_000) {
    const v = await village(page);
    s2.push({ t: Date.now() - t0, scale: await renderScale(page), scene: v.scene, fps: v.fps });
    noticeSeen = Math.max(noticeSeen, await notices(page));
    await page.waitForTimeout(1000);
  }
  console.log('[TC-054] step 2', s2.map((x) => `${Math.round(x.t / 1000)}s:${x.scale}/${x.scene}/${x.fps}`).join(' '));
  const a = await page.screenshot();
  await page.waitForTimeout(1000);
  const b = await page.screenshot();
  const dir = shotDir();
  if (dir) {
    const { writeFileSync, mkdirSync } = await import('node:fs');
    mkdirSync(dir, { recursive: true });
    writeFileSync(`${dir}/TC-054-slow-a.png`, a);
    writeFileSync(`${dir}/TC-054-slow-b.png`, b);
  }
  // 3. a far sidewalk point
  const far = await spotInView(page, 'farSidewalk');
  const w3 = await walk(page, () => page.mouse.click(far[0], far[1]));
  console.log('[TC-054] step 3', JSON.stringify(w3));
  // 4. "Chỉ đường" → "Công viên" › "Quảng trường" (test case 2026-12-08: after step 3 "Khu trò chơi" is only ≈ 4 m away)
  const w4 = await walk(page, () => guideTo(page, 'Công viên', 'Quảng trường'));
  console.log('[TC-054] step 4', JSON.stringify(w4));
  // 5. the body of "Cửa hàng": walks to the door, then S24
  await bringIntoView(page, 'store');
  const [sx, sy] = await bodyPoint(page, 'store');
  await page.mouse.click(sx, sy);
  await expect.poll(async () => (await village(page).catch(() => ({ player: {} }))).player?.walking, { timeout: 15_000 }).toBe(true);
  await expect(page).toHaveURL(/\/tu-hoc\/cua-hang/, { timeout: 120_000 });
  // 6. back to S26, no CPU limit, every second for 40 s
  await page.getByRole('button', { name: 'Quay lại' }).first().click({ timeout: 60_000 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await expect.poll(async () => (await village(page).catch(() => ({}))).scene, { timeout: 60_000 }).toBe('3d');
  const s6: { t: number; scale: number }[] = [];
  const t6 = Date.now();
  while (Date.now() - t6 < 40_000) {
    s6.push({ t: Date.now() - t6, scale: await renderScale(page) });
    await page.waitForTimeout(1000);
  }
  console.log('[TC-054] step 6', s6.map((x) => `${Math.round(x.t / 1000)}s:${x.scale}`).join(' '));
  await evidence(page, 'TC-054', 'back');
  // 7. a new tab without limit: the first 5 s after the map shows (icons < 20)
  const n = await ctx.newPage();
  await n.goto('/giai-tri');
  await expect.poll(async () => (await village(n).catch(() => ({}))).scene, { timeout: 60_000 }).toBe('3d');
  const s7: { scale: number; icons: number }[] = [];
  const t7 = Date.now();
  while (Date.now() - t7 < 5000) {
    s7.push({ scale: await renderScale(n), icons: (await village(n)).icons });
    await n.waitForTimeout(250);
  }
  console.log('[TC-054] step 7', JSON.stringify(s7));

  // expectations
  expect(s1).toEqual({ scale: 2, scene: '3d' });
  const allowed = [2, 1.5, 1.25, 1];
  expect(s2.every((x) => allowed.includes(x.scale)), 'step 2: only the steps 2 / 1,5 / 1,25 / 1').toBe(true);
  expect(s2.every((x, i) => i === 0 || x.scale <= s2[i - 1]!.scale), 'step 2: stepping down only').toBe(true);
  expect(Math.min(...s2.map((x) => x.scale)), 'step 2: quality lowered').toBeLessThan(2);
  expect(s2.every((x) => x.scene === '3d'), 'step 2: never "still"').toBe(true);
  // each step after ≥ 3 s of slowness: count the seconds spent on each level before the next
  const firstAt = (lvl: number) => s2.find((x) => x.scale <= lvl)?.t;
  const t15 = firstAt(1.5);
  const t125 = firstAt(1.25);
  if (t15 !== undefined) expect(t15, 'first step down after ≥ 3 s').toBeGreaterThanOrEqual(2500);
  if (t15 !== undefined && t125 !== undefined) expect(t125 - t15, '1,5 → 1,25 after ≥ 3 s').toBeGreaterThanOrEqual(2500);
  expect(a.equals(b), 'step 2: decoration still moves (two screenshots differ)').toBe(false);
  expect(noticeSeen, 'step 2: no notice').toBe(0);
  for (const [k, w] of [['3', w3], ['4', w4]] as const) {
    expect(w.walking, `step ${k}: ≥ 3 walking reads`).toBeGreaterThanOrEqual(3);
    expect(w.places, `step ${k}: at different places`).toBeGreaterThanOrEqual(3);
    expect(w.maxStep, `step ${k}: no jump straight to the goal`).toBeLessThan(Math.max(1, w.path * 0.6));
    expect(w.scenes, `step ${k}: scene 3d`).toEqual(['3d']);
    expect.soft(w.speed, `step ${k}: speed ≈ 4,8 m/s (AC-12.7)`).toBeGreaterThan(3.6);
    expect.soft(w.speed, `step ${k}: speed ≈ 4,8 m/s (AC-12.7)`).toBeLessThan(6);
  }
  const back2 = s6.findIndex((x) => x.scale === 2);
  expect(back2, 'step 6: back to 2 within 40 s').toBeGreaterThanOrEqual(0);
  expect(s6.slice(back2).every((x) => x.scale === 2), 'step 6: stays at 2').toBe(true);
  // each step up after ≥ 10 s smooth
  const ups = s6.filter((x, i) => i > 0 && x.scale > s6[i - 1]!.scale).map((x) => x.t);
  console.log('[TC-054] step 6 steps up at', JSON.stringify(ups));
  if (ups.length) expect.soft(ups[0]!, 'step 6: first step up after ≥ 10 s smooth').toBeGreaterThanOrEqual(9000);
  for (let i = 1; i < ups.length; i++) expect(ups[i]! - ups[i - 1]!, 'step 6: ≥ 10 s between steps up').toBeGreaterThanOrEqual(9000);
  expect(s7.every((x) => x.scale === 2), 'step 7: scale 2 while the icons are drawn').toBe(true);
  expect(s7.some((x) => x.icons < 20), 'step 7: read while icons < 20').toBe(true);
});
