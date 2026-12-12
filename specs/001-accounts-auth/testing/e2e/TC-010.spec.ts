import { test, expect } from '@playwright/test';
import { activeStudent, evidence, HV_VIEW, seedGvPage, signIn } from './helpers';

test.use({ viewport: HV_VIEW });

test('[001:AC-3.2] TC-010 HV vừa kích hoạt đăng nhập bằng mật khẩu trong thư, tới thẳng S01', async ({ page, browser }) => {
  const { ctx, page: gv } = await seedGvPage(browser);
  const hv = await activeStudent(gv);
  await ctx.close();

  await signIn(page, hv.email, hv.password!);
  await expect(page).toHaveURL(/\/hv$/);
  await expect(page.getByRole('navigation').last()).toBeVisible();
  await expect(page.getByRole('link', { name: 'Tài khoản' })).toBeVisible();
  // no screen forcing a password change
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: /đổi mật khẩu/i })).toHaveCount(0);
  await evidence(page, 'TC-010', 1);
});
