/* eslint-disable @typescript-eslint/no-explicit-any */
// V26-105 (2026-12-09): at the "Cửa hàng" door the walk stops, turned to the door, nothing opens; a tap on the building opens S24 at once.
import { expect, test } from '@playwright/test';
import { ITEM_PLANS } from '../../../../packages/shared/src/city';
import {
  PHONE, addresses, bodyPoint, bringIntoView, chooseToStore, closeExtra, closeOpened, evidence, near, recorded, recorderNow,
  storeWalkHv, village, waitArrived, waitMapShown,
} from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const towards = (v: any) => {
  const p = ITEM_PLANS.store;
  const want = Math.atan2(p.x - v.player.x, p.z - v.player.z);
  return Math.abs((((v.player.facing - want) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI);
};

test('[019:AC-17.4] TC-120 at the "Cửa hàng" door: stopped, turned to the door, nothing opens; the next tap opens S24 at once', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await storeWalkHv(browser, { viewport: PHONE });
  const urls = addresses(page);
  await chooseToStore(page);
  await waitMapShown(page);
  await waitArrived(page);
  await page.waitForTimeout(3000);
  // 1. stopped at the door, no goal, facing the door; still S26, no loading screen, no S27
  const v = await village(page);
  const d = v.doors.store as number[];
  console.log('[TC-120] arrived', JSON.stringify({ player: v.player, goal: v.goal, door: d.slice(0, 2), url: page.url() }));
  expect(near(v.player, d[0]!, d[1]!, 0.3), 'at the door').toBe(true);
  expect(v.player.walking).toBe(false);
  expect(v.goal).toBeNull();
  expect(Math.abs(Math.abs(v.player.facing) - Math.PI), 'facing ≈ π').toBeLessThan(0.35);
  expect(towards(v), 'turned to the Store').toBeLessThan(0.35);
  await expect(page).toHaveURL(/\/giai-tri$/);
  await expect(page.locator('.village-loading')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Vào chơi' })).toHaveCount(0);
  expect([...urls, ...(await recorded(page)).map((s) => s.url)].filter((u) => u !== '/giai-tri' && !u.startsWith('/hv/ho-so')), 'no other screen').toEqual([]);
  await evidence(page, 'TC-120', 'arrived');
  // 2. a mouse click on the body of "Cửa hàng": S24 at once, the chibi does not walk
  await bringIntoView(page, 'store');
  const [x, y] = await bodyPoint(page, 'store');
  const from = await recorderNow(page);
  const t0 = Date.now();
  await page.mouse.click(x, y);
  await expect(page).toHaveURL(/\/tu-hoc\/cua-hang/, { timeout: 3000 });
  const took = Date.now() - t0;
  const rec = (await recorded(page).catch(() => [])).filter((s) => s.t >= from && s.v);
  console.log(`[TC-120] S24 after ${took} ms; ${rec.length} reads before, walking ${rec.filter((s) => s.v.player?.walking).length}`);
  expect(took, 'S24 opens at once').toBeLessThan(1500);
  expect(rec.filter((s) => s.v.player?.walking).length, 'no walking:true').toBe(0);
  await page.waitForTimeout(1500);
  await evidence(page, 'TC-120', 'S24');
});
