import { expect, test } from '@playwright/test';
import { closeOpened, evidence, guide, hvPage, installButton, offlineHeading, waitSw } from './helpers';

test.afterEach(closeOpened);

test('[025:NFR-7] TC-059 keyboard only: Tab to "Cài ứng dụng", Enter opens the guide with focus inside, Esc gives it back; target ≥ 44 × 44 px; offline state is role="alert"', async ({ browser }) => {
  const { ctx, page } = await hvPage(browser, { device: 'iphone' });
  await page.goto('/hv');
  await expect(page).toHaveTitle(/Lớp của tôi/);
  // 1. Chỉ dùng bàn phím: Tab tới "Cài ứng dụng"
  const btn = installButton(page);
  await expect(btn).toBeVisible();
  let reached = false;
  for (let i = 0; i < 25 && !reached; i++) {
    await page.keyboard.press('Tab');
    reached = await btn.evaluate((el) => el === document.activeElement);
  }
  expect(reached, 'Tab reaches "Cài ứng dụng"').toBe(true);
  // Enter → the guide, focus inside it (its title or the dialog)
  await page.keyboard.press('Enter');
  await expect(guide(page)).toBeVisible();
  expect(await guide(page).evaluate((d) => d.contains(document.activeElement))).toBe(true);
  // Tab qua hộp thoại: focus stays inside
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Tab');
    expect(await guide(page).evaluate((d) => d.contains(document.activeElement)), `Tab ${i + 1} inside the guide`).toBe(true);
  }
  await evidence(page, 'TC-059', 1);
  // Esc → closed, focus back on the button
  await page.keyboard.press('Escape');
  await expect(guide(page)).toHaveCount(0);
  await expect(btn).toBeFocused();
  // 2. Đo vùng chạm của nút
  const b = (await btn.boundingBox())!;
  expect(b.width).toBeGreaterThanOrEqual(44);
  expect(b.height).toBeGreaterThanOrEqual(44);
  // 3. Trạng thái mất mạng có role="alert"
  await waitSw(page);
  await ctx.setOffline(true);
  await page.reload();
  await expect(offlineHeading(page)).toBeVisible({ timeout: 3000 });
  await expect(page.getByRole('alert')).toContainText('Không có kết nối mạng');
  await evidence(page, 'TC-059', 3);
});
