/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, MAP, api, closeOpened, evidence, newHv, openMap3d, village, waitStill } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-2.9] TC-229 "Đi tới" of an old Phố giao tiếp mission walks to the Khách sạn door and opens nothing', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  // an old (pre-V26-89) "Vừa" Phố giao tiếp mission stored for today (dev preset)
  const today = await api(page, 'POST', '/api/dev/missions', { ids: ['bridge', 'street-1', 'quiz-5'], boxSeen: true, panelSeen: true });
  console.log('[TC-229] preset', JSON.stringify(today).slice(0, 300));
  await openMap3d(page);
  await page.getByRole('button', { name: /^Nhiệm vụ/ }).first().click();
  const panel = page.getByRole('dialog', { name: 'Nhiệm vụ hằng ngày' });
  await expect(panel).toBeVisible();
  const row = panel.locator('li, article, section').filter({ hasText: 'Học 1 tình huống ở Phố giao tiếp' }).last();
  await expect(row).toBeVisible();
  await evidence(page, 'TC-229', 1);
  await row.getByRole('button', { name: /Đi tới/ }).click();
  await page.waitForTimeout(400);
  const v0 = await village(page);
  const d = v0.doors.conv2;
  console.log('[TC-229] goal', JSON.stringify(v0.goal), 'guide', v0.guide, 'door conv2', JSON.stringify(d));
  expect(v0.goal).not.toBeNull();
  expect(Math.hypot(v0.goal.x - d[0], v0.goal.z - d[1]), 'the marker before the Khách sạn door').toBeLessThan(1.5);
  await waitStill(page, 40_000);
  await page.waitForTimeout(1500);
  const v1 = await village(page);
  expect(Math.hypot(v1.player.x - d[0], v1.player.z - d[1])).toBeLessThan(1.5);
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  expect(JSON.stringify(v1.features)).not.toMatch(/streetSign|phoGiaoTiep/i);
  await expect(page.getByText('Phố giao tiếp', { exact: true })).toHaveCount(0);
  await evidence(page, 'TC-229', 2);
});
