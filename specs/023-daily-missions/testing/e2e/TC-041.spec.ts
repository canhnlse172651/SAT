import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, openMap, openPanel } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-7.4] TC-041 "Chỉ đường", "Lịch sử xu" and "Kênh chung" each close the panel; never open together', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await openMap(page);
  const panel = page.getByRole('dialog', { name: 'Nhiệm vụ hằng ngày' });
  // 1. "Chỉ đường"
  await openPanel(page);
  await page.getByRole('button', { name: 'Chỉ đường' }).click();
  await expect(page.getByRole('menu', { name: 'Chỉ đường' })).toBeVisible();
  await expect(panel).toHaveCount(0);
  await evidence(page, 'TC-041', 1);
  await page.keyboard.press('Escape');
  // 2. "Lịch sử xu"
  await openPanel(page);
  await page.getByRole('button', { name: 'Lịch sử xu' }).click();
  await expect(page.getByRole('dialog', { name: 'Lịch sử xu' })).toBeVisible();
  await expect(panel).toHaveCount(0);
  await evidence(page, 'TC-041', 2);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Lịch sử xu' })).toHaveCount(0);
  // 3. "Kênh chung"
  await openPanel(page);
  await page.getByRole('button', { name: /^Kênh chung/ }).first().click();
  await expect(page.getByRole('textbox', { name: /Nhập tin nhắn|Tin nhắn/ })).toBeVisible();
  await expect(panel).toHaveCount(0);
  await evidence(page, 'TC-041', 3);
});
