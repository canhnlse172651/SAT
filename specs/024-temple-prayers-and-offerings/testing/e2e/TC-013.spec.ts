import { expect, test } from '@playwright/test';
import { MAP, PHONE, TEMPLE, closeOpened, evidence, newHv, openMap, templeItem, village } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-2.5] TC-013 back from S32 opened by tapping the building: chibi at the temple door, zoom 50 %, centred, focus on the building', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await openMap(page);
  // S32 opened by tapping the building: zoom out until it is in the window, tap the main hall (no drag)
  const inside = (p: [number, number]) => p[0] > 30 && p[0] < PHONE.width - 80 && p[1] > 140 && p[1] < PHONE.height - 80;
  for (let i = 0; i < 8 && !inside((await village(page)).parts.temple.hall); i++) {
    await page.getByRole('button', { name: 'Thu nhỏ' }).click();
    await page.waitForTimeout(700);
  }
  const [hx, hy] = (await village(page)).parts.temple.hall;
  expect(inside([hx, hy])).toBe(true);
  await page.mouse.click(hx, hy);
  await expect(page).toHaveURL(new RegExp(`${TEMPLE}$`), { timeout: 30_000 });
  await expect(page.locator('[data-screen="S32"]')).toBeVisible();
  // 1. "Quay lại"
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  const ok = page.getByRole('button', { name: 'Tôi đã hiểu' });
  if (await ok.isVisible().catch(() => false)) await ok.click();
  await page.waitForTimeout(2500);
  const v = await village(page);
  console.log('back:', JSON.stringify({ zoom: v.zoom, player: v.player, target: v.target, door: v.doors.temple }));
  await evidence(page, 'TC-013', 1);
  // the chibi stands at the temple door, back to the gate (facing the town, east = heading +π/2)
  expect(v.player.x).toBeCloseTo(v.doors.temple[0], 0);
  expect(v.player.z).toBeCloseTo(v.doors.temple[1], 0);
  expect(Math.abs(v.player.facing - Math.PI / 2)).toBeLessThan(0.3);
  // initial view of 019: zoom 50 %, chibi in the middle of the window
  expect(v.zoom).toBeCloseTo(0.5, 2);
  expect(Math.abs(v.player.sx - PHONE.width / 2)).toBeLessThan(24);
  // "ở giữa" = the middle of the map part (the window minus the top bar), as 019 §7 / 019 TC-015
  const bar = await page.evaluate(() => document.querySelector<HTMLElement>('.village-bar')!.getBoundingClientRect().bottom);
  expect(Math.abs(v.player.sy - (PHONE.height + bar) / 2), `sy ${v.player.sy} vs map-part centre ${(PHONE.height + bar) / 2}`).toBeLessThan(24);
  // focus on the building "Chùa"
  await expect(templeItem(page)).toBeFocused();
});
