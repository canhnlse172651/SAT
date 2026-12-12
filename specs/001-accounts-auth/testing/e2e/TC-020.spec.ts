import { test, expect } from '@playwright/test';
import { advanceClock, DAY, devSession, evidence, HV_VIEW, MIN, resetClock } from './helpers';

test.use({ viewport: HV_VIEW });

test('[001:AC-5.3] [001:AC-5.4] TC-020 Phiên HV hết hạn sau 30 ngày không thao tác', async ({ page }) => {
  await devSession(page, { role: 'HV' });
  await page.goto('/hv');
  const tabs = page.getByRole('navigation', { name: 'Thanh tab' });
  await expect(tabs).toBeVisible();
  try {
    // 1. 29 days later: tap "Tự học" — still signed in
    await advanceClock(page, 29 * DAY);
    const tuHoc = tabs.getByRole('link', { name: 'Tự học' });
    await expect.soft(tuHoc, 'tab "Tự học" (D-REL-1 removed it)').toBeVisible();
    if (await tuHoc.count()) await tuHoc.click();
    else await tabs.getByRole('link', { name: 'Xếp hạng' }).click(); // the same kind of action on another tab
    await expect(page).not.toHaveURL(/\/dang-nhap/);
    expect((await page.request.get('/api/session')).status()).toBe(200);
    await evidence(page, 'TC-020', 1);

    // 2. 30 days + 1 minute more: "Tài khoản" → "Đổi mật khẩu" → submit
    await advanceClock(page, 30 * DAY + 1 * MIN);
    await tabs.getByRole('link', { name: 'Tài khoản' }).click();
    const change = page.getByRole('button', { name: /^Đổi mật khẩu/ }).first();
    if (await change.isVisible({ timeout: 3_000 }).catch(() => false)) {
      await change.click();
      await page.getByRole('textbox', { name: 'Mật khẩu hiện tại', exact: true }).fill('HocVien2026');
      await page.getByRole('textbox', { name: 'Mật khẩu mới', exact: true }).fill('HocVienMoi2027');
      await page.getByRole('textbox', { name: 'Xác nhận mật khẩu mới', exact: true }).fill('HocVienMoi2027');
      await page.getByRole('button', { name: 'Lưu mật khẩu' }).click();
    }
    await expect(page).toHaveURL(/\/dang-nhap/, { timeout: 15_000 });
    await expect(page.getByText('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.')).toBeVisible();
    await evidence(page, 'TC-020', 2);
  } finally {
    await resetClock(page);
  }
});
