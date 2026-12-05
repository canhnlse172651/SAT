/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { BARRIER, MAP as MAP_RECT, METRE, OUT_ROAD_X } from '../../../../packages/shared/src/city';
import { DESKTOP, centreOn, closeOpened, evidence, openMap3d, seedHv, tapGround, village, waitStill, zoomTo } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-23.1] TC-155 the south outskirts beyond a ≥ 4 m forest strip, one road; forest edge on every side; west / east outskirts without topic buildings; a tap on the strip stops short', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await openMap3d(page);
  // 1. zoom 0 %
  await zoomTo(page, 0);
  await page.waitForTimeout(1000);
  await evidence(page, 'TC-155', 'zoom0');
  // 2. map, barrier, outRoad
  const v = await village(page);
  const [bx0, bx1, bz0, bz1] = v.barrier as number[];
  console.log('[TC-155] map', JSON.stringify(v.map), 'barrier', JSON.stringify(v.barrier), 'outRoad', JSON.stringify(v.outRoad));
  expect((bz1! - bz0!) / METRE, 'strip ≥ 4 m deep').toBeGreaterThanOrEqual(4);
  expect(v.outRoad[0]).toBe(OUT_ROAD_X);
  for (const id of ['airport', 'station']) expect(v.doors[id][1], `${id} south of the strip`).toBeGreaterThan(bz1!);
  // the map reaches every side: the whole enlarged map is in view at 0 % (the forest edge on every side — picture)
  expect(v.map).toEqual([MAP_RECT.x0, MAP_RECT.x1, MAP_RECT.z0, MAP_RECT.z1]);
  // west / east outskirts: only "Chùa" and the farm beyond the strip's width; no topic building there
  const topic = ['conv1', 'conv2', 'conv3', 'conv4', 'conv5', 'conv6', 'conv7', 'airport', 'station'];
  for (const id of topic) {
    const d = v.doors[id];
    expect(d[0] >= bx0! && d[0] <= bx1!, `${id} not in the west / east outskirts`).toBe(true);
  }
  for (const id of ['temple', 'farm']) if (v.doors[id]) expect(v.doors[id][0] < bx0! || v.doors[id][0] > bx1!, `${id} in its own outskirts`).toBe(true);
  // 3. a tap on the strip at x = 10
  const zMid = (BARRIER.z0 + BARRIER.z1) / 2;
  await zoomTo(page, 0.5);
  await centreOn(page, 10, zMid);
  await tapGround(page, 10, zMid);
  await page.waitForTimeout(300);
  const g = (await village(page)).goal;
  console.log('[TC-155] goal', JSON.stringify(g));
  expect(g, 'a target marker').not.toBeNull();
  expect(g.z <= bz0! + 0.05 || g.z >= bz1! - 0.05 || Math.abs(g.x - OUT_ROAD_X) < 3, 'the marker is off the forest').toBe(true);
  // the walk never goes into the forest strip (outside the road)
  let inForest = 0;
  for (let i = 0; i < 200; i++) {
    const w = await village(page);
    const p = w.player;
    if (p.z > bz0! + 0.05 && p.z < bz1! - 0.05 && Math.abs(p.x - OUT_ROAD_X) > 3) inForest++;
    if (!p.walking && !w.goal) break;
    await page.waitForTimeout(100);
  }
  await waitStill(page);
  const end = await village(page);
  expect(inForest).toBe(0);
  expect(Math.hypot(end.player.x - g.x, end.player.z - g.z)).toBeLessThan(0.6);
  await evidence(page, 'TC-155', 'strip');
});
