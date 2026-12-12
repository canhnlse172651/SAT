/* eslint-disable @typescript-eslint/no-explicit-any */
// V26-105 (2026-12-09): a tap, a "Chỉ đường" choice or a building tap before the chibi reaches the Store replaces the walk for good.
import { type Page, expect, test } from '@playwright/test';
import { LOT_GATE } from '../../../../packages/shared/src/city';
import {
  PHONE, RUNNER, addresses, bodyPoint, chooseToStore, closeExtra, closeOpened, evidence, guideTo, label, near, recorded, recorderNow,
  storeWalkHv, village, waitMapShown,
} from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

/** "Đến Cửa hàng" again; returns once the chibi has walked 1 – 2 s towards the Store (not there yet). */
async function walkingToStore(page: Page) {
  await chooseToStore(page);
  await waitMapShown(page);
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 10_000 }).toBe(true);
  await page.waitForTimeout(1200);
  const v = await village(page);
  const d = v.doors.store as number[];
  expect(v.player.walking, 'still walking').toBe(true);
  expect(near(v.player, d[0]!, d[1]!, 1), 'not at the Store yet').toBe(false);
  expect(v.highlight).toBe('store');
  return v;
}
/** After the chibi stopped: 5 s more — no goal, standing, never walking towards the Store again. */
async function staysPut(page: Page, what: string) {
  await expect.poll(async () => { const v = await village(page); return v.goal === null && !v.player.walking; }, { timeout: 60_000 }).toBe(true);
  const from = await recorderNow(page);
  const at = (await village(page)).player;
  await page.waitForTimeout(5000);
  const rec = (await recorded(page)).filter((s) => s.t >= from && s.v);
  expect(rec.length, `${what}: reads`).toBeGreaterThan(10);
  for (const s of rec) {
    expect(s.v.goal, `${what} t=${s.t}: goal`).toBeNull();
    expect(s.v.player.walking, `${what} t=${s.t}: walking`).toBe(false);
    expect(near(s.v.player, at.x, at.z, 0.01), `${what} t=${s.t}: standing`).toBe(true);
  }
  return at;
}

test('[019:AC-18.1] TC-122 a tap, a "Chỉ đường" choice or a building tap during the walk to the Store replaces it for good', async ({ browser }) => {
  test.setTimeout(400_000);
  const { page } = await storeWalkHv(browser, { viewport: PHONE });
  const urls = addresses(page);

  // 1. a tap on the park lawn
  let v = await walkingToStore(page);
  let lawn = v.spots.lawn as [number, number];
  const top = await page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.tagName, lawn);
  expect(top, 'the lawn point is on the map').toBe('CANVAS');
  v = await village(page);
  lawn = v.spots.lawn;
  const from1 = await recorderNow(page);
  await page.mouse.click(lawn[0], lawn[1]);
  await page.mouse.move(1, 1);
  const d = v.doors.store as number[];
  // [data-village] is written every ~150 ms: wait for the goal to leave the Store door (or fail after 2 s)
  await expect.poll(async () => { const g = (await village(page)).goal; return !!g && !near(g, d[0]!, d[1]!, 1); }, { timeout: 2000 }).toBe(true);
  v = await village(page);
  console.log('[TC-122] 1: goal after the tap', JSON.stringify(v.goal), 'highlight', v.highlight);
  expect(near(v.goal, d[0]!, d[1]!, 1), '1: goal no longer the Store door').toBe(false);
  expect(near(v.goal, 3.5, 2.0, 0.6), '1: goal = the tapped lawn point (3.5; 2.0)').toBe(true);
  let at = await staysPut(page, '1');
  const hl1 = (await recorded(page)).filter((s) => s.t > from1 + 300 && s.v?.player?.walking).map((s) => s.v.highlight);
  expect(hl1.filter((h) => h === 'store').length, '1: "Cửa hàng" no longer highlighted').toBe(0);
  expect(near(at, 3.5, 2.0, 0.6), `1: stopped at the lawn point ${JSON.stringify(at)}`).toBe(true);
  await evidence(page, 'TC-122', 'lawn');

  // 2. "Chỉ đường" → "Khu trò chơi"
  await walkingToStore(page);
  await guideTo(page, 'Khu trò chơi');
  await page.mouse.move(1, 1);
  await expect(page.locator('#village-guide-menu')).toBeHidden();
  await expect.poll(async () => { const g = (await village(page)).goal; return g && near(g, LOT_GATE.x, LOT_GATE.z, 0.31); }, { timeout: 3000 }).toBe(true);
  at = await staysPut(page, '2');
  expect(near(at, LOT_GATE.x, LOT_GATE.z, 0.35), `2: at the arched gate ${JSON.stringify(at)}`).toBe(true);
  await evidence(page, 'TC-122', 'gate');

  // 3. a mouse click on the body of "Chạy cùng chibi"
  await walkingToStore(page);
  const box = await label(page, 'runner').boundingBox();
  const vp = page.viewportSize()!;
  console.log('[TC-122] 3: runner label', JSON.stringify(box));
  expect(box && box.y > 60 && box.y < vp.height - 80, '3: the runner is in view').toBe(true);
  const [x, y] = await bodyPoint(page, 'runner');
  await page.mouse.click(x, y);
  await page.mouse.move(1, 1);
  await expect.poll(async () => (await village(page).catch(() => ({ pending: 'gone' }))).pending, { timeout: 2000 }).not.toBeNull();
  await expect(page).toHaveURL(new RegExp(`${RUNNER}$`), { timeout: 60_000 });
  await expect(page.getByRole('button', { name: 'Vào chơi' })).toBeVisible({ timeout: 30_000 });
  await evidence(page, 'TC-122', 'S27');
  expect(urls.filter((u) => u.startsWith('/tu-hoc/cua-hang')), 'S24 never opens').toEqual([]);
});
