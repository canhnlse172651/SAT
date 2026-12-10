/* eslint-disable @typescript-eslint/no-explicit-any */
// V26-107 – V26-115: one river from the mountain lake over the waterfall, across the north outskirts, down the valley and
// past the farm into the farm lake; a tap on the water walks to the nearest walkable point.
import { expect, test } from '@playwright/test';
import { FARM_LAKE, RIVER, WEST_OUTSKIRTS, inFarmLake } from '../../../../packages/shared/src/city';
import { HD, closeExtra, closeOpened, evidence, judged, newHv, openMap, village } from './helpers';
import { centerOn, clickGround, onCanvas, onWater, riverAt, walkSamples, zoomIn, zoomMin } from './north';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-19.2] TC-127 one river from the mountains to the farm lake, a tap on the water', async ({ browser }) => {
  test.setTimeout(600_000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  // 1. the whole river at the smallest zoom
  await zoomMin(page);
  await page.mouse.move(1, 1);
  await page.waitForTimeout(800);
  await evidence(page, 'TC-127', '1-zoom0');
  // the river's course as drawn: starts at the mountains (north-west), ends in the farm lake; none in the west outskirts
  const first = RIVER[0]!;
  const last = RIVER.at(-1)!;
  console.log('[TC-127] 1: river', RIVER.length, 'points from', JSON.stringify(first), 'to', JSON.stringify(last), 'half widths', [...new Set(RIVER.map((p) => p.h))]);
  expect(first.x).toBeLessThan(-80);
  expect(first.z).toBeLessThan(-80);
  expect(inFarmLake(last.x, last.z) || Math.hypot(last.x - FARM_LAKE.x, last.z - FARM_LAKE.z) < 25).toBe(true);
  // its width from the foot of the range (below the waterfall the stream is still narrowing in) to the lake's mouth
  // (the last ≈ 2 m widen into the lake)
  RIVER.forEach((p, i) => {
    if (i < 20 || i > RIVER.length - 5) return;
    expect(2 * p.h, `width at (${p.x}; ${p.z})`).toBeGreaterThanOrEqual(2);
    expect(2 * p.h, `width at (${p.x}; ${p.z})`).toBeLessThanOrEqual(4);
  });
  for (const p of RIVER) {
    expect(p.x >= WEST_OUTSKIRTS.x0 && p.x <= WEST_OUTSKIRTS.x1 && p.z >= WEST_OUTSKIRTS.z0 && p.z <= WEST_OUTSKIRTS.z1, 'no river in the west outskirts').toBe(false);
  }
  // 2. "Phóng to" 3 times; the mountains (lake, waterfall), the lane's bridge, east along the river, the valley, past the farm, the lake
  await zoomIn(page, 3);
  const shots: [string, () => Promise<unknown>][] = [
    ['2-mountains', async () => { const m = (await village(page)).spots.mountains; return centerOn(page, -83, -80).then(() => m); }],
    ['2-lane-bridge', () => centerOn(page, 0, -72.5)],
    ['2-east', () => centerOn(page, 60, -72.6)],
    ['2-valley', () => centerOn(page, 80, -45)],
    ['2-farm-east', () => centerOn(page, 96, -10)],
    ['2-into-lake', () => centerOn(page, 88, 30)],
  ];
  for (const [name, go] of shots) {
    await go();
    await page.mouse.move(1, 1);
    await page.waitForTimeout(700);
    await evidence(page, 'TC-127', name);
  }
  // QA run 2026-12-10-1002 (screenshots TC-127-1-zoom0, TC-127-2-*): one blue river, continuous except under bridges, from a
  // small lake on the range over a waterfall (rocks, white foam), winding west → east with several bends, turning south
  // into the valley north of the farm, out of the east edge, south through the forest past the yard and paddies, then west
  // into the lake; brown earth bank rims, no trails along the banks; no farm building, path or paddy covered.
  judged('TC-127', {
    'step 1: one river mountains → waterfall → north outskirts (≥ 2 bends) → valley → past the farm → farm lake; none in the west outskirts': true,
    'step 2: 2 – 4 m, brown earth bank rim, blue water, waterfall with rocks and white foam, no bank trails, nothing of the farm covered': true,
  });
  // 3. the lane's bridge in the middle; click the water beside it
  await centerOn(page, 0, -72.5);
  const w = (await village(page)).spots.river as [number, number];
  expect(await onCanvas(page, w)).toBe(true);
  await page.mouse.click(w[0], w[1]);
  const s3 = await walkSamples(page, 300, 120_000);
  const g3 = s3.find((s) => s.goal)?.goal ?? null;
  console.log('[TC-127] 3: goal', JSON.stringify(g3), 'last', JSON.stringify(s3.at(-1)));
  expect(g3, '3: a goal').toBeTruthy();
  expect(onWater(g3!.x, g3!.z), '3: goal not on the water').toBe(false);
  for (const s of s3) {
    expect(s.onWalk, `3: t=${s.t} walkable`).toBe(true);
    expect(onWater(s.x, s.z), `3: t=${s.t} (${s.x}; ${s.z}) not on the water`).toBe(false);
  }
  expect(s3.at(-1)!.walking).toBe(false);
  await evidence(page, 'TC-127', '3-river-tap');
  // (extra, away from any bridge) the middle of the river at x ≈ 18: the chibi stops on a bank
  await clickGround(page, 18.2, -76.3);
  const s4 = await walkSamples(page, 300, 120_000);
  const g4 = s4.find((s) => s.goal)?.goal ?? null;
  const r4 = g4 && riverAt(g4.x, g4.z);
  console.log('[TC-127] 3b: goal', JSON.stringify(g4), 'from the centre line', r4 && r4.d.toFixed(2), 'half width', r4 && r4.h);
  expect(g4).toBeTruthy();
  expect(onWater(g4!.x, g4!.z)).toBe(false);
  expect(r4!.d, '3b: on the bank, next to the water').toBeLessThan(r4!.h + 1.5);
  for (const s of s4) expect(onWater(s.x, s.z), `3b: t=${s.t} (${s.x}; ${s.z})`).toBe(false);
  await evidence(page, 'TC-127', '3b-river-tap-bank');
});
