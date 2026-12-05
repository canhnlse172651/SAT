/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { HD, bodyPoint, closeOpened, label, newHv, openMap, village, waitScene } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-12.2] TC-064 the chibi starts at the plaza and comes back in front of the building it opened', async ({ browser }) => {
  test.setTimeout(180000);
  const { page } = await newHv(browser, { viewport: HD });
  await page.goto('/hv');
  await page.getByRole('navigation', { name: 'Thanh tab' }).getByRole('link', { name: 'Giải trí' }).click();
  await openMap(page).catch(() => undefined);
  await waitScene(page);
  let v = await village(page);
  expect({ x: v.player.x, z: v.player.z }).toEqual(v.spawn);
  // 2. "AI là triệu phú" → S27 → "Quay lại bản đồ"
  await label(page, 'quiz').click();
  let arrival = 0;
  while (!(await page.locator('.village-loading[data-loading="loading"]').count())) {
    arrival = (await village(page).catch(() => ({ player: { facing: arrival } }))).player.facing;
    await page.waitForTimeout(100);
  }
  await expect(page).toHaveURL(/ai-la-trieu-phu$/, { timeout: 40_000 });
  await page.getByRole('button', { name: 'Quay lại bản đồ' }).click();
  await waitScene(page);
  v = await village(page);
  const q = v.doors.quiz as number[];
  expect(Math.hypot(v.player.x - q[0]!, v.player.z - q[1]!)).toBeLessThan(0.3);
  console.log('[TC-064] facing at the door', arrival, 'after coming back', v.player.facing);
  // the doorFacing of the arrival (turned to the door) turned by π = back to the door
  const away = v.player.facing - (arrival - Math.PI);
  expect(Math.abs(Math.atan2(Math.sin(away), Math.cos(away))), 'back to the door').toBeLessThan(0.35);
  // 3. "Cửa hàng" → S24 → "Quay lại"
  const [sx, sy] = await bodyPoint(page, 'store');
  await page.mouse.click(sx, sy);
  await expect(page).toHaveURL(/\/tu-hoc\/cua-hang/, { timeout: 40_000 });
  await page.getByRole('button', { name: 'Quay lại' }).first().click();
  await waitScene(page);
  v = await village(page);
  const s = v.doors.store as number[];
  expect(Math.hypot(v.player.x - s[0]!, v.player.z - s[1]!)).toBeLessThan(0.3);
});
