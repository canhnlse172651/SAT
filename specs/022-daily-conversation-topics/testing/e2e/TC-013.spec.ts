import { expect, test } from '@playwright/test';
import { DESKTOP, MAP, TOPIC, closeOpened, evidence, openGuide, openMap3d, seedHv, village, waitStill } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-2.7] TC-013 "Chỉ đường" → "Giao tiếp" → "Bệnh viện & nhà thuốc" walks there, highlights it, opens nothing', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await openMap3d(page);
  await waitStill(page);
  const v0 = await village(page);
  // 1. open the group only
  await openGuide(page);
  const group = page.getByRole('menu', { name: 'Chỉ đường' }).getByRole('menuitem', { name: 'Giao tiếp' });
  await group.click();
  await expect(page.getByRole('menu', { name: 'Giao tiếp' })).toBeVisible();
  await page.waitForTimeout(600);
  const v1 = await village(page);
  expect(v1.player.walking).toBe(false);
  expect(v1.goal).toBeNull();
  expect(v1.highlight ?? null).toBeNull();
  expect(Math.hypot(v1.player.x - v0.player.x, v1.player.z - v0.player.z)).toBeLessThan(0.05);
  await evidence(page, 'TC-013', 1);
  await group.click();
  await expect(page.getByRole('menu', { name: 'Giao tiếp' })).toHaveCount(0);
  // 2. choose the hospital
  await group.click();
  await page.getByRole('menu', { name: 'Giao tiếp' }).getByRole('menuitem', { name: 'Bệnh viện & nhà thuốc' }).click();
  await expect(page.getByRole('menu', { name: 'Chỉ đường' })).toHaveCount(0);
  await page.waitForTimeout(300);
  const v2 = await village(page);
  const door = v2.doors.conv6;
  expect(v2.goal, 'target marker').not.toBeNull();
  expect(Math.hypot(v2.goal.x - door[0], v2.goal.z - door[1]), 'goal before the hospital door').toBeLessThan(1.5);
  expect(v2.highlight).toBe('conv6');
  await evidence(page, 'TC-013', 2);
  // 3. arrive: stops, turned to the door (−z, the building behind it), nothing opens
  await waitStill(page, 40_000);
  await page.waitForTimeout(800);
  const v3 = await village(page);
  expect(Math.hypot(v3.player.x - door[0], v3.player.z - door[1])).toBeLessThan(1.5);
  expect(Math.abs(Math.cos(v3.player.facing) + 1), 'faces the door').toBeLessThan(0.1);
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  await expect(page.getByText('Phố giao tiếp')).toHaveCount(0);
  await evidence(page, 'TC-013', 3);
  // 4. tap the hospital: S31 opens at once
  const t0 = Date.now();
  const hosp = page.locator('.village-label[data-item="conv6"]');
  await hosp.focus();
  await page.waitForTimeout(800);
  await hosp.click({ timeout: 10_000 });
  await expect(page).toHaveURL(new RegExp(`${TOPIC('benh-vien')}$`), { timeout: 5000 });
  expect(Date.now() - t0).toBeLessThan(3000);
  await expect(page.getByRole('heading', { level: 1, name: 'Bệnh viện & nhà thuốc · 医院和药店 yīyuàn hé yàodiàn' })).toBeVisible();
  await evidence(page, 'TC-013', 4);
});
