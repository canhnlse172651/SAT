/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { HD, closeExtra, closeOpened, guideTo, newHv, openMap, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-15.4] TC-088 choosing the place the chibi already stands at does nothing', async ({ browser }) => {
  test.setTimeout(180000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  await guideTo(page, 'Công viên', 'Quảng trường');
  await page.waitForTimeout(300);
  let v = await village(page);
  await expect(page.locator('.village-guide')).toHaveCount(0);
  expect(v.goal).toBeNull();
  expect(v.player.walking).toBe(false);
  await guideTo(page, 'Cửa hàng');
  const door = (await village(page)).doors.store as number[];
  await expect.poll(async () => { const w = await village(page); return w.goal === null && !w.player.walking && Math.hypot(w.player.x - door[0]!, w.player.z - door[1]!) < 0.3; }, { timeout: 60_000 }).toBe(true);
  const at = await village(page);
  console.log('[TC-088] stopped at', at.player.x, at.player.z, 'door', at.doors.store.slice(0, 2).join(' '));
  await guideTo(page, 'Cửa hàng');
  await page.waitForTimeout(300);
  v = await village(page);
  expect(v.goal).toBeNull();
  expect(v.player.walking).toBe(false);
  await page.waitForTimeout(1500);
  await expect(page).toHaveURL(/\/giai-tri$/);
});
