/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, type Page } from '@playwright/test';
import { DESKTOP, MAP, TOPIC, closeOpened, evidence, openMap3d, seedHv, toPlaza, village, waitStill } from './helpers';

test.afterEach(closeOpened);

async function guideTo(page: Page, id: 'airport' | 'station', row: string) {
  await page.getByRole('button', { name: 'Chỉ đường', exact: true }).click();
  await page.getByRole('menu', { name: 'Chỉ đường' }).getByRole('menuitem', { name: 'Giao tiếp' }).click();
  await page.getByRole('menu', { name: 'Giao tiếp' }).getByRole('menuitem', { name: row }).click();
  await expect(page.getByRole('menu', { name: 'Chỉ đường' })).toHaveCount(0);
  await expect(page.getByRole('menu', { name: 'Giao tiếp' })).toHaveCount(0);
  await page.waitForTimeout(300);
  const v = await village(page);
  const d = v.doors[id];
  expect(v.goal, 'target marker').not.toBeNull();
  expect(Math.hypot(v.goal.x - d[0], v.goal.z - d[1]), 'marker before the door').toBeLessThan(1.5);
  expect(v.guide).toBe(id);
  expect(v.highlight, 'highlighted on the way').toBe(id);
  await waitStill(page, 40_000);
  await page.waitForTimeout(1000);
  const w = await village(page);
  expect(Math.hypot(w.player.x - d[0], w.player.z - d[1])).toBeLessThan(1.5);
  expect(Math.abs(Math.cos(w.player.facing) + 1), 'turned to the door').toBeLessThan(0.1);
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
}

test('[022:AC-24.2] TC-165 "Chỉ đường" → "Giao tiếp" → "Sân bay" / "Ga tàu" walk to the door (highlighted), open nothing; a tap then opens S31 at once', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await openMap3d(page);
  await toPlaza(page);
  await guideTo(page, 'airport', 'Sân bay');
  await evidence(page, 'TC-165', 1);
  let t0 = Date.now();
  await page.locator('.village-label[data-item="airport"]').click();
  await expect(page).toHaveURL(new RegExp(`${TOPIC('san-bay')}$`), { timeout: 5000 });
  expect(Date.now() - t0).toBeLessThan(3000);
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  await expect.poll(async () => (await village(page).catch(() => ({}))).player?.x, { timeout: 60_000 }).not.toBeUndefined();
  await guideTo(page, 'station', 'Ga tàu');
  await evidence(page, 'TC-165', 2);
  t0 = Date.now();
  await page.locator('.village-label[data-item="station"]').focus();
  await page.waitForTimeout(600);
  t0 = Date.now();
  await page.locator('.village-label[data-item="station"]').click();
  await expect(page).toHaveURL(new RegExp(`${TOPIC('ga-tau-san-bay')}$`), { timeout: 5000 });
  expect(Date.now() - t0).toBeLessThan(3000);
  await expect(page.getByRole('heading', { level: 1, name: 'Ga tàu · 火车站 huǒchēzhàn' })).toBeVisible();
});
