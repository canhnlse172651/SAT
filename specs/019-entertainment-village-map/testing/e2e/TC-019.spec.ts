import { type Page, expect, test } from '@playwright/test';
import { HD, PHONE, SMALL, closeOpened, evidence, judged, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

async function wheel(page: Page, dy: number, n: number) {
  const vp = page.viewportSize()!;
  await page.mouse.move(vp.width / 2, vp.height / 2);
  for (let k = 0; k < n; k++) {
    await page.mouse.wheel(0, dy);
    await page.waitForTimeout(40);
  }
  await page.waitForTimeout(500);
}

async function ends(page: Page, tag: string) {
  const vp = page.viewportSize()!;
  await wheel(page, -100, 40);
  // a busy page may drop wheel ticks: go on until the zoom stops changing
  for (let k = 0; k < 6 && (await village(page)).zoom < 0.999; k++) await wheel(page, -100, 20);
  const hi = await village(page);
  expect(hi.zoom, `${tag} max`).toBeCloseTo(1, 2);
  expect(hi.pxPerMetre).toBeCloseTo(hi.maxPxPerMetre, 1);
  // the shorter side of the map part (under the top bar)
  const top = await page.evaluate(() => document.querySelector<HTMLElement>('.village-bar')!.getBoundingClientRect().bottom);
  const shorter = Math.min(vp.width, vp.height - top);
  console.log(`[TC-019] ${tag}: 9 × max ${9 * hi.maxPxPerMetre} shorter side ${shorter} (window ${Math.min(vp.width, vp.height)})`);
  expect.soft(Math.abs(9 * hi.maxPxPerMetre - shorter), `${tag}: 9 × maxPxPerMetre vs shorter side of the map part`).toBeLessThanOrEqual(2);
  await wheel(page, 100, 80);
  for (let k = 0; k < 6 && (await village(page)).zoom > 0.001; k++) await wheel(page, 100, 20);
  const lo = await village(page);
  expect(lo.zoom, `${tag} min`).toBeCloseTo(0, 2);
  expect(lo.pxPerMetre).toBeCloseTo(lo.minPxPerMetre, 1);
  await evidence(page, 'TC-019', `${tag}-min`);
}

test('[019:AC-5.2] TC-019 wheel / pinch zoom between the two ends', async ({ browser }) => {
  test.setTimeout(360_000);
  const a = await newHv(browser, { viewport: HD });
  await openMap(a.page);
  await ends(a.page, '1280');
  await a.ctx.close();
  // 3. pinch on a 390×844 touch screen
  const b = await newHv(browser, { viewport: PHONE, hasTouch: true });
  await openMap(b.page);
  const cdp = await b.ctx.newCDPSession(b.page);
  const pinch = async (from: number, to: number) => {
    const cx = 195;
    const cy = 450;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cx - from, y: cy, id: 1 }, { x: cx + from, y: cy, id: 2 }] });
    for (let s = 1; s <= 10; s++) {
      const d = from + ((to - from) * s) / 10;
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: cx - d, y: cy, id: 1 }, { x: cx + d, y: cy, id: 2 }] });
      await b.page.waitForTimeout(20);
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await b.page.waitForTimeout(400);
  };
  const z0 = (await village(b.page)).zoom;
  await pinch(40, 140);
  // the state is written every 150 ms and at the end of a gesture (test-cases.md: wait ≤ 600 ms before reading)
  await expect.poll(async () => (await village(b.page)).zoom, { timeout: 1000, intervals: [100] }).toBeGreaterThan(z0);
  const z1 = (await village(b.page)).zoom;
  expect(z1, 'spread zooms in').toBeGreaterThan(z0);
  for (let k = 0; k < 6; k++) await pinch(40, 160);
  expect((await village(b.page)).zoom).toBeLessThanOrEqual(1);
  for (let k = 0; k < 10; k++) await pinch(160, 30);
  const z2 = (await village(b.page)).zoom;
  expect(z2).toBeGreaterThanOrEqual(0);
  expect(z2, 'pinch zooms out').toBeLessThan(z1);
  // zoom 0 % on the 390×844 phone too (QA 2026-12-08 re-run: the zoom-0 forest margin was reduced for 022 NFR-17) — the
  // screenshot must show the whole map and a forest strip on all four sides
  for (let k = 0; k < 8 && (await village(b.page)).zoom > 0.001; k++) await wheel(b.page, 100, 20);
  const lo390 = await village(b.page);
  expect(lo390.zoom, '390 min').toBeCloseTo(0, 2);
  expect(lo390.pxPerMetre).toBeCloseTo(lo390.minPxPerMetre, 1);
  await evidence(b.page, 'TC-019', '390-min');
  await b.ctx.close();
  // 4. 360×640
  const c = await newHv(browser, { viewport: SMALL });
  await openMap(c.page);
  await ends(c.page, '360');
  judged('TC-019', {
    // QA 2026-12-08 17:30 re-run (zoom-0 forest margin 0.4 m, 022 NFR-17): TC-019-1280-min / -390-min / -360-min — the whole map
    // (town, park, outskirts with Chùa, Sân bay / Ga tàu, the dairy farm) with a band of forest beyond its lawn on the left,
    // right, top and bottom at 1280×720, 390×844 and 360×640 (at 1280×720 the forest reaches the window's top and bottom edges)
    'zoom 0 %: the whole map and a forest strip on all four sides (1280×720, 390×844, 360×640)': true,
  });
});
