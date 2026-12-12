import { test, expect } from '@playwright/test';
import { devSession, evidence, HV_VIEW } from './helpers';

test.use({ viewport: HV_VIEW });

test('[001:AC-20.9] TC-078 Đăng xuất HV khi không có kết quả ôn tập chưa lưu: hộp thoại thường', async ({ page }) => {
  await devSession(page, { role: 'HV' });
  await page.goto('/hv/ho-so');
  await page.getByRole('button', { name: 'Đăng xuất', exact: true }).click();
  const dlg = page.getByRole('alertdialog');
  await expect(dlg.getByRole('heading', { name: 'Đăng xuất khỏi SAT?' })).toBeVisible();
  await expect(dlg).not.toContainText('kết quả ôn tập chưa được lưu');
  await expect(dlg.getByRole('button', { name: 'Vẫn đăng xuất' })).toHaveCount(0);
  await evidence(page, 'TC-078', 1);
  await dlg.getByRole('button', { name: 'Hủy' }).click();
  await expect(page).toHaveURL(/\/hv\/ho-so$/);
});
