import { expect, test } from '@playwright/test';
import { closeOpened, evidence, guide, hvPage, installButton } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-4.4] TC-025 "Đã hiểu", the close button and Esc close the guide, focus back on "Cài ứng dụng", screen unchanged', async ({ browser }) => {
  const { page } = await hvPage(browser, { device: 'iphone' });
  await page.goto('/hv');
  await expect(page).toHaveTitle(/Lớp của tôi/);
  const url = page.url();
  const heading = await page.getByRole('heading', { level: 1 }).first().innerText();
  const closeWith = async (how: string, close: () => Promise<void>) => {
    await installButton(page).click();
    await expect(guide(page)).toBeVisible();
    await close();
    await expect(guide(page)).toHaveCount(0);
    await expect(installButton(page), `${how}: focus back on the button`).toBeFocused();
    expect(page.url()).toBe(url);
    await expect(page.getByRole('heading', { level: 1 }).first()).toHaveText(heading);
  };
  // 1. "Đã hiểu"
  await closeWith('Đã hiểu', () => guide(page).getByRole('button', { name: 'Đã hiểu' }).click());
  // 2. nút đóng
  await closeWith('Đóng', () => guide(page).getByRole('button', { name: 'Đóng' }).click());
  // 3. Esc
  await closeWith('Esc', () => page.keyboard.press('Escape'));
  await evidence(page, 'TC-025', 1);
});
