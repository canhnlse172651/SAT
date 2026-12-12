/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { HD, closeExtra, closeOpened, drag, evidence, guideTo, newHv, openMap, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-15.2] TC-086 "Chỉ đường" turns the camera follow back on; a drag while walking stops it', async ({ browser }) => {
  test.setTimeout(180000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  expect((await village(page)).zoom).toBeCloseTo(0.5, 2);
  // 1. drag 300 px
  await drag(page, 640, 420, -300, 0, 15);
  await page.waitForTimeout(400);
  expect((await village(page)).follow, 'after the drag').toBe(false);
  // 2. "Khu trò chơi"
  await guideTo(page, 'Khu trò chơi');
  await expect.poll(async () => (await village(page)).follow, { timeout: 1000 }).toBe(true);
  const samples: any[] = [];
  const t0 = Date.now();
  let dragged = false;
  let tAfter: any = null;
  let iAfter = -1;
  while (Date.now() - t0 < 40_000) {
    const v = await village(page);
    samples.push(v);
    if (v.player.walking && !dragged && Date.now() - t0 > 1500) {
      // 3. a 60 px drag while walking
      await drag(page, 640, 420, 0, -60, 6);
      await page.waitForTimeout(300);
      dragged = true;
      tAfter = await village(page);
      iAfter = samples.length;
      expect(tAfter.follow, 'after the 60 px drag').toBe(false);
      continue;
    }
    if (dragged && !v.player.walking) break;
    await page.waitForTimeout(100);
  }
  const before = samples.filter((s) => s.follow && s.player.walking);
  expect(before.length, 'samples while following').toBeGreaterThan(3);
  for (const s of before) {
    expect(s.player.sx, 'x ≥ 20 % from the left').toBeGreaterThanOrEqual(0.2 * HD.width);
    expect(s.player.sx, 'x ≥ 20 % from the right').toBeLessThanOrEqual(0.8 * HD.width);
    expect(s.player.sy, 'y ≥ 20 % from the top').toBeGreaterThanOrEqual(0.2 * HD.height);
    expect(s.player.sy, 'y ≥ 20 % from the bottom').toBeLessThanOrEqual(0.8 * HD.height);
  }
  // after the drag: the view stands still while the chibi walks on
  const after = samples.slice(iAfter);
  const moving = after.filter((s) => s.player.walking);
  expect(moving.length, 'the chibi walked on after the drag').toBeGreaterThan(2);
  for (const s of after) {
    expect(Math.hypot(s.target[0] - tAfter.target[0], s.target[1] - tAfter.target[1]), 'the view stands still').toBeLessThan(0.01);
    expect(s.follow).toBe(false);
  }
  const end = await village(page);
  expect(Math.hypot(end.player.x - 10, end.player.z + 11.9), 'arrived at the gate').toBeLessThan(0.35);
  await evidence(page, 'TC-086', 1);
});
