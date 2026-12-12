import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, hvOf, newWorkspace, openMap3d, seedHv, village, zoomTo } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-2.1] TC-146 "Sân bay" and "Ga tàu" in the south outskirts beyond the forest strip, one road; same doors and map in two workspaces', async ({ browser }) => {
  test.setTimeout(180_000);
  const a = await seedHv(browser, 2, { viewport: DESKTOP });
  await openMap3d(a.page);
  await zoomTo(a.page, 0);
  await a.page.waitForTimeout(800);
  await evidence(a.page, 'TC-146', 'A');
  const va = await village(a.page);
  const [bx0, bx1, bz0, bz1] = va.barrier as number[];
  console.log('[TC-146] barrier', JSON.stringify(va.barrier), 'outRoad', JSON.stringify(va.outRoad), 'map', JSON.stringify(va.map), 'airport', JSON.stringify(va.doors.airport), 'station', JSON.stringify(va.doors.station));
  for (const id of ['airport', 'station']) {
    const d = va.doors[id];
    expect(d[1], `${id} south of the forest strip`).toBeGreaterThan(bz1!);
    expect(d[0] >= bx0! && d[0] <= bx1!, `${id} within the strip's width`).toBe(true);
  }
  // exactly one road through the strip
  expect(Array.isArray(va.outRoad) && va.outRoad.length === 2).toBe(true);
  // outRoad = [x of the one road through the strip, its south end z]: between the two doors, reaching past the strip
  expect(va.outRoad[0]).toBeGreaterThan(va.doors.station[0]);
  expect(va.outRoad[0]).toBeLessThan(va.doors.airport[0]);
  expect(va.outRoad[1]).toBeGreaterThanOrEqual(bz1!);
  // the town is north of the strip
  for (const id of ['conv1', 'conv2', 'conv3', 'conv4', 'conv5', 'conv6', 'conv7']) expect(va.doors[id][1], id).toBeLessThan(bz0!);
  const gvB = await newWorkspace(browser);
  const b = await hvOf(browser, gvB.page, { viewport: DESKTOP });
  await openMap3d(b.page);
  await zoomTo(b.page, 0);
  const vb = await village(b.page);
  const pick = (v: { doors: Record<string, number[]> }) => Object.fromEntries(Object.entries(v.doors).map(([k, d]) => [k, [d[0], d[1]]]));
  expect(pick(vb)).toEqual(pick(va));
  expect(vb.map).toEqual(va.map);
  expect(vb.barrier).toEqual(va.barrier);
  expect(vb.outRoad).toEqual(va.outRoad);
  await evidence(b.page, 'TC-146', 'B');
});
