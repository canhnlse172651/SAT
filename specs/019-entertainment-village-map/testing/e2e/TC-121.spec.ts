/* eslint-disable @typescript-eslint/no-explicit-any */
// V26-105 (2026-12-09): under reduced motion "Đến Cửa hàng" places the chibi at the Store door at once (as AC-15.5).
import { expect, test } from '@playwright/test';
import {
  PHONE, addresses, chooseToStore, closeExtra, closeOpened, evidence, near, recorded, storeWalkHv, waitMapShown,
} from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-17.5] TC-121 reduced motion: the chibi is placed at the "Cửa hàng" door at once, no walking frame, no slide, no S24', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await storeWalkHv(browser, { viewport: PHONE, reducedMotion: true });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const urls = addresses(page);
  await chooseToStore(page);
  await waitMapShown(page);
  await page.waitForTimeout(3500);
  const rec = await recorded(page);
  const shown = rec.filter((s) => s.url === '/giai-tri' && !s.loading && s.v && /^(3d|still)$/.test(s.v.scene));
  const t0 = shown[0]!.t;
  const win = shown.filter((s) => s.t <= t0 + 3000);
  const door = win[0]!.v.door as number[];
  const at = win.find((s) => near(s.v.player, door[0]!, door[1]!, 0.3));
  // every view target the page published from the map's first report (loading screen still up included) to the end of the window
  const targets = [...new Set(rec.filter((s) => s.v?.target && s.t <= t0 + 3000).map((s) => JSON.stringify(s.v.target)))];
  const spawnView = rec.find((s) => s.v?.target);
  console.log(`[TC-121] first published state t=${spawnView?.t} (shown at ${t0}): ${JSON.stringify(spawnView?.v.player)} target ${JSON.stringify(spawnView?.v.target)} loading "${spawnView?.loading}"`);
  console.log(`[TC-121] first frame ${JSON.stringify(win[0]!.v.player)}; at the door +${at ? at.t - t0 : '-'} ms; targets ${targets.join(' ')}; reads ${win.length}`);
  expect(at, 'placed at the door').toBeTruthy();
  expect(at!.t - t0, 'within ≤ 600 ms').toBeLessThanOrEqual(600);
  expect(win.filter((s) => s.v.player.walking).map((s) => s.t), 'no walking:true').toEqual([]);
  const last = win.at(-1)!.v;
  expect(Math.abs(Math.abs(last.player.facing) - Math.PI), 'facing ≈ π').toBeLessThan(0.35);
  expect(near(last.player, door[0]!, door[1]!, 0.3), 'stays at the door').toBe(true);
  expect(targets.length, 'the view target changes once, no in-between values').toBeLessThanOrEqual(2);
  expect([...urls, ...rec.map((s) => s.url)].filter((u) => u.startsWith('/tu-hoc/cua-hang')), 'no S24').toEqual([]);
  await expect(page).toHaveURL(/\/giai-tri$/);
  await evidence(page, 'TC-121', 'reduced');
});
