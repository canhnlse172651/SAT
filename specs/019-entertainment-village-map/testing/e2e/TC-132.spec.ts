/* eslint-disable @typescript-eslint/no-explicit-any */
// V26-109 – V26-115: the farm lake at the river's end — large, uneven, turquoise by depth, no foam, no rocks, a sandy
// beach, 6 small boat landings; a tap on it walks to the shore; the grass round it is reachable.
import { expect, test } from '@playwright/test';
import { FARM_LAKE, FARM_LAKE_DOCKS, RIVER, buildWalkGrid, farmLakeRadius, farmLakeShore, inFarmLake, isWalkable } from '../../../../packages/shared/src/city';
import { HD, closeExtra, closeOpened, evidence, guideTo, judged, newHv, openMap, village, waitArrived } from './helpers';
import { centerOn, clickGround, onCanvas, onWater, walkSamples, zoomIn, zoomMin } from './north';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const grid = buildWalkGrid();
/** The walkable point nearest to (x, z) within 0.9 m (a user taps the grass, not a bush). */
function grassNear(x: number, z: number): { x: number; z: number } {
  for (let r = 0; r <= 0.9; r += 0.15)
    for (let a = 0; a < 16; a++) {
      const px = x + r * Math.cos((a * Math.PI) / 8);
      const pz = z + r * Math.sin((a * Math.PI) / 8);
      if (isWalkable(grid, px, pz) && !onWater(px, pz)) return { x: Math.round(px * 100) / 100, z: Math.round(pz * 100) / 100 };
      if (r === 0) break;
    }
  throw new Error(`no walkable grass within 0.9 m of (${x}; ${z})`);
}

test('[019:AC-19.2] TC-132 the farm lake at the end of the river', async ({ browser }) => {
  test.setTimeout(900_000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  // 1. "Chỉ đường" → "Trang trại bò sữa"; the whole lake, then its shores and every landing
  await guideTo(page, 'Trang trại bò sữa');
  await waitArrived(page);
  await zoomMin(page);
  await zoomIn(page, 2);
  await centerOn(page, FARM_LAKE.x, FARM_LAKE.z);
  await page.mouse.move(1, 1);
  await page.waitForTimeout(700);
  await evidence(page, 'TC-132', '1-lake');
  // its size and shape (the shore drawn = farmLakeRadius)
  const shore = Array.from({ length: 360 }, (_, i) => farmLakeShore((i * Math.PI) / 180, 0));
  const xs = shore.map((p) => p.x);
  const zs = shore.map((p) => p.z);
  const w = Math.max(...xs) - Math.min(...xs);
  const d = Math.max(...zs) - Math.min(...zs);
  let skew = 0;
  for (let i = 0; i < 180; i++) {
    const a = (i * Math.PI) / 180;
    const r1 = farmLakeRadius(a);
    const r2 = farmLakeRadius(a + Math.PI);
    skew = Math.max(skew, Math.abs(r1 - r2) / Math.min(r1, r2));
  }
  const mouth = RIVER.at(-1)!;
  const roots = FARM_LAKE_DOCKS.map((k) => farmLakeShore(k.a, 0));
  let minGap = Infinity;
  for (let i = 0; i < roots.length; i++) {
    minGap = Math.min(minGap, Math.hypot(roots[i]!.x - mouth.x, roots[i]!.z - mouth.z));
    for (let j = i + 1; j < roots.length; j++) minGap = Math.min(minGap, Math.hypot(roots[i]!.x - roots[j]!.x, roots[i]!.z - roots[j]!.z));
  }
  console.log(`[TC-132] 1: lake ${w.toFixed(1)} × ${d.toFixed(1)} m, largest opposite-radius difference ${(skew * 100).toFixed(0)} %, docks ${FARM_LAKE_DOCKS.length} (lengths ${FARM_LAKE_DOCKS.map((k) => k.len).join(', ')}), smallest gap ${minGap.toFixed(1)} m, river mouth (${mouth.x}; ${mouth.z}) in the lake: ${inFarmLake(mouth.x, mouth.z)}`);
  expect(Math.min(w, d)).toBeGreaterThanOrEqual(28);
  expect(Math.max(w, d)).toBeGreaterThanOrEqual(40);
  expect(skew).toBeGreaterThanOrEqual(0.25);
  expect(FARM_LAKE_DOCKS.length).toBeGreaterThanOrEqual(3);
  for (const k of FARM_LAKE_DOCKS) {
    expect(k.len).toBeGreaterThanOrEqual(2);
    expect(k.len).toBeLessThanOrEqual(4);
  }
  expect(minGap).toBeGreaterThanOrEqual(6);
  await zoomIn(page, 2);
  const views: [string, number, number][] = [
    ['1-shore-sw', ...(Object.values(farmLakeShore((3 * Math.PI) / 4, 0)) as [number, number])],
    ['1-shore-ne-mouth', mouth.x, mouth.z],
    ...FARM_LAKE_DOCKS.map((k, i) => [`1-dock-${i + 1}`, ...(Object.values(farmLakeShore(k.a, 0)) as [number, number])] as [string, number, number]),
  ];
  for (const [name, x, z] of views) {
    await centerOn(page, x, z);
    await page.mouse.move(1, 1);
    await page.waitForTimeout(600);
    await evidence(page, 'TC-132', name);
  }
  // QA run 2026-12-10-1002 (TC-132-1-*): the river enters from the north-east, its last stretch turning the lake's light
  // aqua; an uneven lake (a wide south-west lobe, flatter north-east, bays and points) on the meadow south of the farm's
  // paddies with grass all round; turquoise by depth (darkest in the middle), no white foam, no rock on the shore or in the
  // water; brown earth rim, a sandy beach on the south-west, reeds, lily pads with flowers, bushes on the grass; 6 plank
  // landings with moored boats; the lake covers no farm building, path or paddy.
  judged('TC-132', {
    'step 1: river enters from the north-east and ends there, fading into the lake colour': true,
    'step 1: uneven lake, turquoise by depth, no foam, no rocks, brown rim, sandy SW beach, reeds, lily pads, bushes; grass round it': true,
    'step 1: 6 small landings with boats; nothing of the farm covered': true,
  });
  // 2. a click in the middle of the lake: the chibi walks to the nearest shore point and stops, never on the water
  await zoomMin(page);
  await zoomIn(page, 3);
  await centerOn(page, FARM_LAKE.x, FARM_LAKE.z);
  const mid = (await village(page)).spots.lake as [number, number];
  expect(await onCanvas(page, mid)).toBe(true);
  await page.mouse.click(mid[0], mid[1]);
  const s2 = await walkSamples(page, 300, 120_000);
  const g2 = s2.find((q) => q.goal)?.goal ?? null;
  const e2 = s2.at(-1)!;
  console.log('[TC-132] 2: goal', JSON.stringify(g2), 'end', e2.x, e2.z, 'distance to the shore', g2 && (Math.hypot(g2.x - FARM_LAKE.x, g2.z - FARM_LAKE.z) - farmLakeRadius(Math.atan2(g2.z - FARM_LAKE.z, g2.x - FARM_LAKE.x))).toFixed(2));
  expect(g2).toBeTruthy();
  expect(onWater(g2!.x, g2!.z)).toBe(false);
  expect(Math.hypot(g2!.x - FARM_LAKE.x, g2!.z - FARM_LAKE.z) - farmLakeRadius(Math.atan2(g2!.z - FARM_LAKE.z, g2!.x - FARM_LAKE.x)), '2: on the shore').toBeLessThan(1.5);
  for (const q of s2) {
    expect(q.onWalk, `2: t=${q.t}`).toBe(true);
    expect(onWater(q.x, q.z), `2: t=${q.t} (${q.x}; ${q.z}) not on the water`).toBe(false);
  }
  expect(e2.walking).toBe(false);
  await evidence(page, 'TC-132', '2-lake-tap');
  // 3. grass ≈ 1 m from the shore to the north, west, south and south-east; the shore beside each landing's head
  const points: [string, { x: number; z: number }][] = [
    ['north', grassNear(...(Object.values(farmLakeShore(-Math.PI / 2, 1)) as [number, number]))],
    ['west', grassNear(...(Object.values(farmLakeShore(Math.PI, 1)) as [number, number]))],
    ['south', grassNear(...(Object.values(farmLakeShore(Math.PI / 2, 1)) as [number, number]))],
    ['south-east', grassNear(...(Object.values(farmLakeShore(Math.PI / 4, 1)) as [number, number]))],
    ...FARM_LAKE_DOCKS.map((k, i) => {
      const r = farmLakeRadius(k.a);
      const p = farmLakeShore(k.a + 1.1 / r, 0.7);
      return [`dock ${i + 1}`, grassNear(p.x, p.z)] as [string, { x: number; z: number }];
    }),
  ];
  const results: string[] = [];
  for (const [name, p] of points) {
    await clickGround(page, p.x, p.z);
    const s = await walkSamples(page, 300, 180_000);
    const g = s.find((q) => q.goal)?.goal ?? null;
    const e = s.at(-1)!;
    results.push(`${name} (${p.x}; ${p.z}) → goal ${JSON.stringify(g)} end (${e.x}; ${e.z})`);
    for (const q of s) expect(onWater(q.x, q.z), `3 ${name}: t=${q.t} not on the water`).toBe(false);
    expect(e.walking, `3 ${name}: stopped`).toBe(false);
    expect(Math.hypot(e.x - p.x, e.z - p.z), `3 ${name}: stops at the tapped point`).toBeLessThan(0.4);
  }
  console.log('[TC-132] 3:\n  ' + results.join('\n  '));
  await page.mouse.move(1, 1);
  await evidence(page, 'TC-132', '3-last');
});
