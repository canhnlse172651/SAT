/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { HD, closeOpened, drag, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-13.3] TC-075 "Về nhân vật" centres the chibi at the same zoom and follows again', async ({ browser }) => {
  test.setTimeout(150000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  const zin = page.getByRole('button', { name: 'Phóng to' });
  for (let k = 0; k < 40 && (await zin.isEnabled()); k++) await zin.click();
  for (let k = 0; k < 3; k++) await drag(page, 640, 400, -300, 0);
  let v = await village(page);
  expect(v.player.sx < 0 || v.player.sx > 1280, 'chibi out of the frame').toBe(true);
  const z = v.zoom;
  await page.getByRole('button', { name: 'Về nhân vật' }).click();
  await page.waitForTimeout(1200);
  v = await village(page);
  const top = await page.evaluate(() => document.querySelector<HTMLElement>('.village-bar')!.getBoundingClientRect().bottom);
  console.log('[TC-075] after recenter', v.player.sx, v.player.sy, 'bar', top);
  expect(Math.abs(v.player.sx - 640)).toBeLessThanOrEqual(4);
  expect(Math.abs(v.player.sy - 360), 'middle of the window').toBeLessThanOrEqual(4);
  void top;
  expect(v.zoom).toBeCloseTo(z, 4);
  expect(v.follow).toBe(true);
  // 2. a new target: the view follows
  await page.mouse.click(640, 600);
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 3000 }).toBe(true);
  expect((await village(page)).follow).toBe(true);
});
