import { expect, test } from '@playwright/test';
import { HD, closeOpened, drag, label, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-5.5] TC-022 a press that becomes a drag or a pinch never selects', async ({ browser }) => {
  test.setTimeout(120_000);
  const { ctx, page } = await newHv(browser, { viewport: HD, hasTouch: true });
  await openMap(page);
  const calm = async () => {
    const v = await village(page);
    expect(v.player.walking).toBe(false);
    expect(v.goal).toBeNull();
    expect(v.pending).toBeNull();
    await expect(page).toHaveURL(/\/giai-tri$/);
    await expect(page.locator('.village-loading:not([data-loading="page"])')).toHaveCount(0);
  };
  // 1. on the floating name "Cửa hàng", drag 40 px
  const t0 = (await village(page)).target;
  const b = (await label(page, 'store').boundingBox())!;
  await drag(page, b.x + b.width / 2, b.y + b.height / 2, 40, 0);
  await page.waitForTimeout(400);
  await calm();
  const t1 = (await village(page)).target;
  expect(t1, 'the map moved').not.toEqual(t0);
  // 2. on the sidewalk, drag 40 px
  const s = (await village(page)).spots.farSidewalk as [number, number];
  await drag(page, s[0], s[1], 0, 40);
  await page.waitForTimeout(400);
  await calm();
  expect((await village(page)).target).not.toEqual(t1);
  // 3. a pinch starting on a building
  const q = (await label(page, 'quiz').boundingBox())!;
  const cx = q.x + q.width / 2;
  const cy = q.y + q.height + 20;
  const z0 = (await village(page)).zoom;
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cx - 10, y: cy, id: 1 }, { x: cx + 10, y: cy, id: 2 }] });
  for (let k = 1; k <= 8; k++)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: cx - 10 - k * 10, y: cy, id: 1 }, { x: cx + 10 + k * 10, y: cy, id: 2 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(600);
  expect((await village(page)).zoom).not.toBeCloseTo(z0, 3);
  await calm();
});
