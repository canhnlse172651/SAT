import { test, expect } from '@playwright/test';
import { activeStudent, api, clearThrottles, evidence, HV_VIEW, seedGvPage, signIn } from './helpers';

test.use({ viewport: HV_VIEW });

test('[001:AC-3.4] TC-012 HV bị khóa: đúng mật khẩu → thông báo khóa; sai mật khẩu → thông báo chung', async ({ page, browser }) => {
  const { ctx, page: gv } = await seedGvPage(browser);
  const hv = await activeStudent(gv);
  await api(gv, 'POST', `/api/students/${hv.id}/lock`);
  await ctx.close();

  await page.goto('/dang-nhap');
  await clearThrottles(page);
  await signIn(page, hv.email, hv.password!);
  await expect(page.getByText('Tài khoản của bạn đã bị khóa. Vui lòng liên hệ giáo viên của bạn.')).toBeVisible();
  await expect(page).toHaveURL(/\/dang-nhap/);
  await evidence(page, 'TC-012', 1);

  await signIn(page, hv.email, 'SaiMatKhau9');
  await expect(page.getByText('Email hoặc mật khẩu không đúng.')).toBeVisible();
  await expect(page.getByText('Tài khoản của bạn đã bị khóa. Vui lòng liên hệ giáo viên của bạn.')).toHaveCount(0);
  await evidence(page, 'TC-012', 2);
  await clearThrottles(page);
});
