import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, missionsButton, newHv, openMap } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-7.3] TC-040 "Nhiệm vụ" closes "Chỉ đường", the player list, folds "Kênh chung" to its round icon, and opens the panel', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await openMap(page);
  const panel = page.getByRole('dialog', { name: 'Nhiệm vụ hằng ngày' });
  // 1. "Chỉ đường" open
  await page.getByRole('button', { name: 'Chỉ đường' }).click();
  await expect(page.getByRole('menu', { name: 'Chỉ đường' })).toBeVisible();
  await missionsButton(page).click();
  await expect(page.getByRole('menu', { name: 'Chỉ đường' })).toHaveCount(0);
  await expect(panel).toBeVisible();
  await evidence(page, 'TC-040', 1);
  await page.keyboard.press('Escape');
  // 2. the player list ("Đang online: n")
  await page.getByRole('button', { name: /^Đang online/ }).click();
  const list = page.getByRole('dialog').filter({ hasNotText: 'Nhiệm vụ hằng ngày' });
  await expect(list).toHaveCount(1);
  await evidence(page, 'TC-040', '2-list');
  await missionsButton(page).click({ timeout: 10_000 });
  await expect(list).toHaveCount(0);
  await expect(panel).toBeVisible();
  await evidence(page, 'TC-040', 2);
  await page.keyboard.press('Escape');
  // 3. "Kênh chung"
  await page.getByRole('button', { name: /^Kênh chung/ }).first().click();
  const chat = page.locator('.city-chat, [aria-label="Kênh chung"]').filter({ has: page.getByRole('textbox') });
  await expect(page.getByRole('textbox', { name: /Nhập tin nhắn|Tin nhắn/ })).toBeVisible();
  await missionsButton(page).click();
  await expect(page.getByRole('textbox', { name: /Nhập tin nhắn|Tin nhắn/ })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^Kênh chung/ }).first()).toBeVisible();
  await expect(panel).toBeVisible();
  expect(await chat.count()).toBe(0);
  await evidence(page, 'TC-040', 3);
});
