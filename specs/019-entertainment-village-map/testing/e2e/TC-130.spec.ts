/* eslint-disable @typescript-eslint/no-explicit-any */
// V26-107 – V26-115: everything that existed stays — buildings, doors, spawn, the opening view, the list and "Chỉ đường",
// the south / west outskirts and the farm; only the map grows north (zoom 0 shows the whole enlarged map).
import { type Page, expect, test } from '@playwright/test';
import { FARM_LAKE } from '../../../../packages/shared/src/city';
import { HD, ITEMS, MAIN_ROWS, PHONE, closeExtra, closeOpened, evidence, guideTo, judged, newHv, openMap, village, waitArrived } from './helpers';
import { RUN_MAP, centerOn, dragBy, projection, zoomIn, zoomMin } from './north';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

/** Doors (x, z) of #1 – #19 before V26-107 (packages/shared/src/city.ts at 926d3719^, `ITEM_PLANS[id].door`). */
const BEFORE_DOORS: Record<string, [number, number]> = {
  runner: [9.15, -16.5], quiz: [4, -11.45], store: [-6.35, -11.45], soon1: [4.2, -16.5], soon2: [15.8, -16.5], soon3: [16, -11.45],
  lucky: [15, 18.55], conv1: [-31.05, -18.5], conv2: [30, -22.05], conv3: [-20, 30.55], conv4: [-10, -32.05], conv5: [30, 20.15],
  conv6: [-30, 10.55], conv7: [10, 30.55], airport: [9.95, 61.9], station: [-9.95, 61.9], temple: [-64.2, 0], community: [20, -0.05], farm: [78.1, -4.95],
};
/** `pxPerMetre` at the opening view on 390 × 844 before V26-107 (QA replay 2026-12-08-2200, TC-115: map z −54,4 – 88,6). */
const BEFORE_PPM_PHONE = 23.02;

async function opening(page: Page, tag: string) {
  await openMap(page);
  const v = await village(page);
  console.log(`[TC-130] 1 ${tag}:`, JSON.stringify({ zoom: v.zoom, ppm: v.pxPerMetre, player: v.player, spawn: v.spawn, map: v.map }));
  expect(v.zoom).toBe(0.5);
  expect(v.map).toEqual(RUN_MAP);
  expect(v.spawn).toEqual({ x: 0, z: 2.5 });
  expect([v.player.x, v.player.z]).toEqual([0, 2.5]);
  expect(Object.keys(v.doors)).toEqual([...ITEMS]);
  for (const id of ITEMS) {
    expect(v.doors[id][0], `${id} door x`).toBeCloseTo(BEFORE_DOORS[id]![0], 2);
    expect(v.doors[id][1], `${id} door z`).toBeCloseTo(BEFORE_DOORS[id]![1], 2);
  }
  expect(await page.locator('.village-label[data-item]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.item))).toEqual([...ITEMS]);
  return v;
}

test('[019:AC-19.5] TC-130 buildings, doors, spawn, opening view, list and menu unchanged; the map grows north', async ({ browser }) => {
  test.setTimeout(600_000);
  const { page } = await newHv(browser, { viewport: HD });
  // 1. the opening view at 1280 × 720 and 390 × 844
  await opening(page, 'HD');
  await evidence(page, 'TC-130', '1-desktop');
  await page.setViewportSize(PHONE);
  const vp = await opening(page, 'phone');
  const ratio = vp.pxPerMetre / BEFORE_PPM_PHONE;
  console.log(`[TC-130] 1: phone pxPerMetre ${vp.pxPerMetre} / ${BEFORE_PPM_PHONE} = ${ratio.toFixed(4)}`);
  expect(ratio).toBeGreaterThan(0.99);
  expect(ratio).toBeLessThan(0.998);
  await evidence(page, 'TC-130', '1-phone');
  // 2. the smallest zoom (whole enlarged map, no drag possible), then drag to each of the four edges two steps in
  await page.setViewportSize(HD);
  await openMap(page);
  await zoomMin(page);
  await page.mouse.move(1, 1);
  await page.waitForTimeout(700);
  await evidence(page, 'TC-130', '2-zoom0');
  const t0 = (await village(page)).target;
  await dragBy(page, 640, 360, 200, 120);
  expect((await village(page)).target, '2: no drag at the smallest zoom').toEqual(t0);
  await zoomIn(page, 2);
  const edges: [string, number, number, number, number][] = [
    // name, world direction (x, z), index into target, expected bound
    ['west', -1, 0, 0, RUN_MAP[0]!], ['east', 1, 0, 0, RUN_MAP[1]!], ['north', 0, -1, 1, RUN_MAP[2]!], ['south', 0, 1, 1, RUN_MAP[3]!],
  ];
  for (const [name, wx, wz, k, bound] of edges) {
    let last = '';
    for (let n = 0; n < 16; n++) {
      const pr = projection(await village(page));
      const a = pr(0, 0);
      const b = pr(wx, wz);
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      // dragging the map against the direction brings that side into view
      await dragBy(page, 640, 360, (-(b[0] - a[0]) / len) * 260, (-(b[1] - a[1]) / len) * 260);
      const t = JSON.stringify((await village(page)).target);
      if (t === last) break;
      last = t;
    }
    const t = (await village(page)).target as number[];
    console.log(`[TC-130] 2: ${name} edge target ${JSON.stringify(t)}`);
    expect(t[k], `2: ${name} edge`).toBeCloseTo(bound, 1);
    await page.mouse.move(1, 1);
    await evidence(page, 'TC-130', `2-edge-${name}`);
  }
  // 3. the list and the menu: no item / row added or removed
  const list = page.getByRole('list', { name: 'Công trình trên bản đồ' }).getByRole('button');
  expect(await list.count()).toBe(19);
  await page.getByRole('button', { name: 'Chỉ đường', exact: true }).click();
  expect(await page.locator('#village-guide-menu [role=menuitem]').allInnerTexts()).toEqual(MAIN_ROWS);
  await page.keyboard.press('Escape');
  // 4. the farm and the meadow round the lake
  await openMap(page);
  await guideTo(page, 'Trang trại bò sữa');
  await waitArrived(page);
  await page.mouse.move(1, 1);
  await page.waitForTimeout(700);
  await evidence(page, 'TC-130', '4-farm');
  await page.getByRole('button', { name: 'Thu nhỏ' }).click();
  await page.waitForTimeout(500);
  await centerOn(page, FARM_LAKE.x, FARM_LAKE.z - 18);
  await page.mouse.move(1, 1);
  await page.waitForTimeout(700);
  await evidence(page, 'TC-130', '4-farm-lake');
  // 5. "Chỉ đường" → "Chùa": the west outskirts
  await openMap(page);
  await guideTo(page, 'Chùa');
  await waitArrived(page);
  await page.mouse.move(1, 1);
  await page.waitForTimeout(700);
  await evidence(page, 'TC-130', '5-temple');
  await page.getByRole('button', { name: 'Thu nhỏ' }).click();
  await page.waitForTimeout(700);
  await evidence(page, 'TC-130', '5-west-outskirts');
  // QA run 2026-12-10-1002 (TC-130-1-*, -2-*, -4-*, -5-*): names as before; at zoom 0 the whole enlarged map with the four
  // strips (north, west, east, south) and the outer forest; the farm's barn, cowshed, wooden house, paddies, windmill, gate,
  // "Đường vào trang trại" in place, nothing covered by river, bridge, lake or village house; the forest south of the
  // paddies is the meadow round the lake; the west outskirts unchanged (temple, gate, bamboo), no river or village house,
  // the mountains do not hide the temple.
  judged('TC-130', {
    'step 2: whole enlarged map at zoom 0 with 4 forest strips and the outer forest on every side': true,
    'step 4: the farm untouched, meadow round the lake south of the paddies': true,
    'step 5: west outskirts as before — no river, no village house, temple not hidden by the mountains': true,
  });
});
