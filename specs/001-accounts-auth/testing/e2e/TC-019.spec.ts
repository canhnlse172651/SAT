import { test, expect } from '@playwright/test';
import { advanceClock, devSession, evidence, GV_VIEW, MIN, HOUR, resetClock, T11 } from './helpers';

test.use({ viewport: GV_VIEW });

test('[001:AC-5.2] [001:AC-5.4] TC-019 Phiên GV hết hạn sau 8 giờ không thao tác', async ({ page }) => {
  await devSession(page, { role: 'GV' });
  await page.goto(T11);
  await expect(page.getByRole('heading', { name: 'Học viên', level: 1 })).toBeVisible();
  try {
    // 1. 7 h 59 min later: an action still works (and extends the session)
    await advanceClock(page, 7 * HOUR + 59 * MIN);
    await page.getByRole('button', { name: 'Thêm học viên' }).first().click();
    await page.getByRole('dialog').getByRole('button', { name: 'Hủy' }).click();
    await page.getByRole('searchbox', { name: 'Tìm học viên' }).fill('Học viên');
    await expect(page.getByRole('row').filter({ hasText: 'Học viên Một' })).toBeVisible();
    await expect(page).toHaveURL(/\/gv\/hoc-vien/);
    await evidence(page, 'TC-019', 1);

    // 2–3. 8 h 1 min more without any action, then a search
    await advanceClock(page, 8 * HOUR + 1 * MIN);
    await page.getByRole('searchbox', { name: 'Tìm học viên' }).fill('Học viên Hai');
    await expect(page).toHaveURL(/\/dang-nhap/, { timeout: 15_000 });
    await expect(page.getByText('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.')).toBeVisible();
    await evidence(page, 'TC-019', 2);
  } finally {
    await resetClock(page);
  }
});
