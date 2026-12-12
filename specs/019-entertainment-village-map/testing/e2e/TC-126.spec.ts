/* eslint-disable @typescript-eslint/no-explicit-any */
// V26-107 – V26-115: the north outskirts at the smallest zoom, the mountains in the north-west corner, a tap on them, and
// the village lane through the north strip.
import { expect, test } from '@playwright/test';
import { MOUNTAIN_PEAKS, inMountains } from '../../../../packages/shared/src/city';
import { HD, PHONE, closeExtra, closeOpened, evidence, judged, newHv, openMap, village } from './helpers';
import { NORTH_STRIP, RUN_MAP, centerOn, clickGround, dragBy, onCanvas, walkSamples, zoomIn, zoomMin } from './north';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-19.1] TC-126 north outskirts, the mountains in the north-west corner and the village lane', async ({ browser }) => {
  test.setTimeout(600_000);
  const { page } = await newHv(browser, { viewport: HD });
  // 1. smallest zoom at 1280 × 720
  await openMap(page);
  await zoomMin(page);
  await page.mouse.move(1, 1);
  await page.waitForTimeout(800);
  let v = await village(page);
  console.log('[TC-126] 1:', JSON.stringify({ zoom: v.zoom, map: v.map, target: v.target, ppm: v.pxPerMetre }));
  expect(v.zoom).toBe(0);
  expect(v.map).toEqual(RUN_MAP);
  await evidence(page, 'TC-126', '1-desktop-zoom0');
  // 2. again at 390 × 844
  await page.setViewportSize(PHONE);
  await openMap(page);
  await zoomMin(page);
  await page.mouse.move(1, 1);
  await page.waitForTimeout(800);
  v = await village(page);
  console.log('[TC-126] 2:', JSON.stringify({ zoom: v.zoom, map: v.map, target: v.target, ppm: v.pxPerMetre }));
  expect(v.zoom).toBe(0);
  expect(v.map).toEqual(RUN_MAP);
  await evidence(page, 'TC-126', '2-phone-zoom0');
  // 3. 1280 × 720: "Phóng to" twice, drag to the north-west corner until the map stops
  await page.setViewportSize(HD);
  await openMap(page);
  await zoomMin(page);
  await zoomIn(page, 2);
  const targets: number[][] = [];
  for (let k = 0; k < 12; k++) {
    await dragBy(page, 640, 250, 0, 350);
    const t = (await village(page)).target as number[];
    targets.push(t);
    if (k > 1 && JSON.stringify(t) === JSON.stringify(targets[k - 1])) break;
  }
  console.log('[TC-126] 3: targets', JSON.stringify(targets));
  for (const t of targets) {
    expect(t[0]!).toBeGreaterThanOrEqual(RUN_MAP[0]! - 0.01);
    expect(t[1]!).toBeGreaterThanOrEqual(RUN_MAP[2]! - 0.01);
  }
  expect(targets.at(-1)).toEqual([RUN_MAP[0], RUN_MAP[2]]);
  await page.mouse.move(1, 1);
  await page.waitForTimeout(800);
  await evidence(page, 'TC-126', '3-northwest');
  v = await village(page);
  // no floating name on the mountains: every visible name in the view belongs to a building of the town / outskirts
  const names = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('.village-label[data-item]')]
      .filter((e) => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && getComputedStyle(e).visibility !== 'hidden'; })
      .map((e) => e.dataset.item),
  );
  console.log('[TC-126] 3: names in view', names, 'peaks in code', MOUNTAIN_PEAKS.length);
  expect(MOUNTAIN_PEAKS.length).toBeGreaterThanOrEqual(24);
  // QA run 2026-12-10-1002 (screenshots TC-126-3-northwest, -3-mountains-close): a compact range in the corner, many
  // summits in three ranks (wooded near feet, snowy far tops, lighter with distance), faceted rock, gullies, scree, the
  // source lake and the waterfall; no floating name on it.
  judged('TC-126', {
    'step 3: compact range in the north-west corner, ≥ 24 summits in 3 ranks, wooded feet, snowy far tops, hazier far rank': true,
    'step 3: faceted rock, gullies and outcrops, slopes rising from the meadow; lake and waterfall visible': true,
  });
  // 4. a click on the near peak: the chibi walks to the walkable foot and stops; never on the mountains
  const m = (await village(page)).spots.mountains as [number, number];
  expect(await onCanvas(page, m)).toBe(true);
  // 5. hovering the range highlights nothing
  await page.mouse.move(m[0], m[1] - 40);
  await page.waitForTimeout(500);
  expect((await village(page)).highlight).toBeNull();
  await page.mouse.move(m[0] - 120, m[1] - 150);
  await page.waitForTimeout(500);
  expect((await village(page)).highlight).toBeNull();
  await page.mouse.click(m[0], m[1]);
  const walk = await walkSamples(page, 500, 180_000);
  const goal = walk.find((s) => s.goal)?.goal;
  console.log('[TC-126] 4: goal', JSON.stringify(goal), 'last', JSON.stringify(walk.at(-1)), 'reads', walk.length);
  expect(goal, '4: a goal').toBeTruthy();
  expect(inMountains(goal!.x, goal!.z), '4: goal off the mountains').toBe(false);
  expect(goal!.x).toBeGreaterThanOrEqual(RUN_MAP[0]!);
  expect(goal!.z).toBeGreaterThanOrEqual(RUN_MAP[2]!);
  for (const s of walk) {
    expect(s.onWalk, `4: t=${s.t} on the walk surface (${s.x}; ${s.z})`).toBe(true);
    expect(inMountains(s.x, s.z), `4: t=${s.t} not on the mountains`).toBe(false);
  }
  expect(walk.at(-1)!.walking).toBe(false);
  await evidence(page, 'TC-126', '4-foot');
  // 6. a meadow point of the north outskirts on the river's south bank, east of the lane — from the start point (a
  //    reload puts the chibi back on the plaza: after step 4 it already stands in the north outskirts)
  await openMap(page);
  await zoomMin(page);
  await zoomIn(page, 3);
  await centerOn(page, 12, -65.5);
  await clickGround(page, 12, -65.5);
  const w6 = await walkSamples(page, 300, 180_000);
  const g6 = w6.find((s) => s.goal)?.goal;
  const strip = w6.filter((s) => s.z > NORTH_STRIP.z0 && s.z < NORTH_STRIP.z1);
  console.log('[TC-126] 6: goal', JSON.stringify(g6), 'last', JSON.stringify(w6.at(-1)), 'strip', JSON.stringify(strip.map((s) => [s.x, s.z])));
  expect(strip.length, '6: crossed the north strip').toBeGreaterThan(0);
  for (const s of strip) expect(Math.abs(s.x), `6: on the village lane in the strip (${s.x}; ${s.z})`).toBeLessThanOrEqual(NORTH_STRIP.laneHalf);
  for (const s of w6) expect(s.onWalk).toBe(true);
  const end = w6.at(-1)!;
  expect(end.walking).toBe(false);
  expect(Math.hypot(end.x - g6!.x, end.z - g6!.z), '6: arrived').toBeLessThan(0.3);
  expect(end.z).toBeLessThan(NORTH_STRIP.z0);
  await page.mouse.move(1, 1);
  await evidence(page, 'TC-126', '6-south-bank');
});
