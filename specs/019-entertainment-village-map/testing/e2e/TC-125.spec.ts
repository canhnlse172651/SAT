/* eslint-disable @typescript-eslint/no-explicit-any */
// V26-105 (2026-12-09): every other way into S26 (and a reload) never walks to the Store; the chibi is placed by AC-12.2.
import { type Page, expect, test } from '@playwright/test';
import {
  MAP, PHONE, RUNNER, bodyPoint, bringIntoView, chooseToStore, closeExtra, closeOpened, evidence, near, recorded, recorderNow,
  startRecorder, storeWalkHv, village, waitArrived, waitMapShown,
} from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

/** 5 s of [data-village] once the map shows: standing at (x, z), no goal, never walking, "Cửa hàng" not highlighted. */
async function noWalk(page: Page, what: string, at?: (v: any) => [number, number]) {
  await waitMapShown(page);
  await page.mouse.move(1, 1);
  await startRecorder(page);
  const from = await recorderNow(page);
  await page.waitForTimeout(5000);
  const rec = (await recorded(page)).filter((s) => s.t >= from && s.v && /^(3d|still)$/.test(s.v.scene));
  expect(rec.length, `${what}: reads`).toBeGreaterThan(10);
  const v = await village(page);
  const [x, z] = at ? at(v) : [v.spawn.x, v.spawn.z];
  console.log(`[TC-125] ${what}: player ${JSON.stringify(v.player)} expected (${x}; ${z}); highlights ${[...new Set(rec.map((s) => s.v.highlight))]}`);
  for (const s of rec) {
    expect(s.v.player.walking, `${what} t=${s.t}: walking`).toBe(false);
    expect(s.v.goal, `${what} t=${s.t}: goal`).toBeNull();
    expect(s.v.highlight, `${what} t=${s.t}: "Cửa hàng" highlighted`).not.toBe('store');
    expect(near(s.v.player, x, z, 0.05), `${what} t=${s.t}: at (${x}; ${z}) ${JSON.stringify(s.v.player)}`).toBe(true);
  }
}

test('[019:AC-18.4] TC-125 other ways into S26 and a reload never walk to the Store', async ({ browser }) => {
  test.setTimeout(480_000);
  const { page, ctx } = await storeWalkHv(browser, { viewport: PHONE });
  // 1. S01 → "Giải trí"
  await page.goto('/hv');
  await page.getByRole('navigation', { name: 'Thanh tab' }).getByRole('link', { name: 'Giải trí' }).click();
  await noWalk(page, '1 (S01 "Giải trí")');
  await evidence(page, 'TC-125', 's01');
  // 2. the address in a new tab
  const tab = await ctx.newPage();
  await tab.goto(MAP);
  await noWalk(tab, '2 (direct link, new tab)');
  await tab.close();
  // 3. S13 "Trò chơi" (012)
  await page.goto('/tu-hoc');
  // wait for the lazy screen: the placeholder of an unbuilt S13, or its "Trò chơi" card
  await expect(page.getByText(/Đang xây dựng/).or(page.getByRole('link', { name: /Trò chơi/ })).first()).toBeVisible({ timeout: 20_000 });
  const placeholder = await page.getByText(/Đang xây dựng/).count();
  if (placeholder) {
    console.log('[TC-125] 3: Bị chặn — S13 is still a placeholder (012 not built), no "Trò chơi" card');
    test.info().annotations.push({ type: 'blocked-step', description: 'step 3: S13 not built (012)' });
  } else {
    await page.getByRole('link', { name: /Trò chơi/ }).first().click();
    await noWalk(page, '3 (S13 "Trò chơi")');
  }
  // 4. "Đến Cửa hàng" → arrived → reload
  await chooseToStore(page);
  await waitMapShown(page);
  await waitArrived(page);
  await page.reload();
  await noWalk(page, '4 (reload)');
  await evidence(page, 'TC-125', 'reload');
  // 5. "Đến Cửa hàng" → arrived → "Chạy cùng chibi" (S27) → "Quay lại bản đồ"
  await chooseToStore(page);
  await waitMapShown(page);
  await waitArrived(page);
  await bringIntoView(page, 'runner');
  const [rx, ry] = await bodyPoint(page, 'runner');
  await page.mouse.click(rx, ry);
  await expect(page).toHaveURL(new RegExp(`${RUNNER}$`), { timeout: 60_000 });
  await page.getByRole('button', { name: 'Quay lại bản đồ' }).click();
  await noWalk(page, '5 (back from S27)', (v) => v.doors.runner);
  await evidence(page, 'TC-125', 'back-S27');
  // 6. "Đến Cửa hàng" → arrived → "Cửa hàng" (S24) → "Quay lại"
  await chooseToStore(page);
  await waitMapShown(page);
  await waitArrived(page);
  await bringIntoView(page, 'store');
  const [sx, sy] = await bodyPoint(page, 'store');
  await page.mouse.click(sx, sy);
  await expect(page).toHaveURL(/\/tu-hoc\/cua-hang/, { timeout: 10_000 });
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: 'Quay lại' }).first().click();
  await noWalk(page, '6 (back from S24)', (v) => v.doors.store);
  await evidence(page, 'TC-125', 'back-S24');
});
