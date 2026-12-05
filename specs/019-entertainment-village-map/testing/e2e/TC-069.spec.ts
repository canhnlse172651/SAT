/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Page, expect, test } from '@playwright/test';
import { HD, TALK_ROWS, bringIntoView, clickAt, closeExtra, closeOpened, label, newHv, openMap, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

/** Samples the chibi every 100 ms from now until it stops (or the page leaves S26). */
async function timedWalk(page: Page, start: () => Promise<void>) {
  const t0 = Date.now();
  await start();
  const samples: any[] = [];
  let started = false;
  while (Date.now() - t0 < 60_000) {
    if (!page.url().endsWith('/giai-tri')) break;
    if (await page.locator('.village-loading[data-loading="loading"]').isVisible().catch(() => false)) break;
    const v = await village(page).catch(() => null);
    if (!v) break;
    samples.push({ t: Date.now() - t0, x: v.player.x, z: v.player.z, w: v.player.walking, path: v.path });
    if (v.player.walking) started = true;
    if (started && !v.player.walking) break;
    await page.waitForTimeout(100);
  }
  return { ms: Date.now() - t0, samples };
}

test('[019:AC-12.7] TC-069 walking times and a steady speed', async ({ browser }) => {
  test.setTimeout(900000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  // 1. the farthest of buildings #1 – #7 by path length
  const v0 = await village(page);
  const near = ['runner', 'quiz', 'store', 'soon1', 'soon2', 'soon3', 'lucky'];
  const dp = v0.doorPaths ?? {};
  console.log('[TC-069] doorPaths', JSON.stringify(Object.fromEntries(near.map((k) => [k, dp[k]]))));
  const far = near.reduce((a, b) => ((dp[b]?.length ?? dp[b] ?? 0) > (dp[a]?.length ?? dp[a] ?? 0) ? b : a));
  await bringIntoView(page, far);
  const w1 = await timedWalk(page, () => clickAt(page, label(page, far)));
  console.log(`[TC-069] 1: ${far} ${w1.ms} ms`);
  expect(w1.ms, `1: tap → ${far} screen`).toBeGreaterThanOrEqual(3000);
  expect(w1.ms).toBeLessThanOrEqual(8000);
  // 2. speed on 3 segments of that walk
  const moving = w1.samples.filter((s) => s.w);
  const a = moving[2]!.t;
  const b = moving.at(-3)!.t;
  const seg = (b - a) / 3;
  const speeds: number[] = [];
  for (let k = 0; k < 3; k++) {
    const part = moving.filter((s) => s.t >= a + k * seg && s.t <= a + (k + 1) * seg);
    let d = 0;
    for (let i = 1; i < part.length; i++) d += Math.hypot(part[i]!.x - part[i - 1]!.x, part[i]!.z - part[i - 1]!.z);
    speeds.push(d / ((part.at(-1)!.t - part[0]!.t) / 1000));
  }
  console.log('[TC-069] 2: speeds', speeds.map((s) => s.toFixed(2)).join(' / '), 'm/s');
  const mean = speeds.reduce((x, y) => x + y) / 3;
  for (const s of speeds) expect(Math.abs(s - mean) / mean, '2: speed within 10 %').toBeLessThanOrEqual(0.1);
  // 3. from the start point each destination of "Chỉ đường"
  const limits: [string, string | undefined, number, number][] = [
    ...TALK_ROWS.filter((r) => r !== 'Ga tàu' && r !== 'Sân bay').map((r) => ['Giao tiếp', r, 0, 12000] as [string, string, number, number]),
    ['Nhà sinh hoạt cộng đồng', undefined, 0, 12000],
    ['Trang trại bò sữa', undefined, 0, 20000],
    ['Giao tiếp', 'Ga tàu', 10000, 15000],
    ['Giao tiếp', 'Sân bay', 10000, 15000],
    ['Chùa', undefined, 10000, 18000],
  ];
  const out: string[] = [];
  const fails: string[] = [];
  for (const [row, sub, lo, hi] of limits) {
    await openMap(page);
    // the clock starts at the tap on the destination row
    await clickAt(page, page.getByRole('button', { name: 'Chỉ đường', exact: true }));
    if (sub) await clickAt(page, page.getByRole('menuitem', { name: row, exact: true }));
    const w = await timedWalk(page, () => clickAt(page, page.getByRole('menuitem', { name: sub ?? row, exact: true })));
    const name = sub ?? row;
    out.push(`${name} ${(w.ms / 1000).toFixed(1)} s`);
    if (w.ms < lo || w.ms > hi) fails.push(`${name}: ${(w.ms / 1000).toFixed(1)} s not in ${lo / 1000} – ${hi / 1000} s`);
  }
  console.log('[TC-069] 3:', out.join(', '));
  expect(fails, '3: walking times').toEqual([]);
});
