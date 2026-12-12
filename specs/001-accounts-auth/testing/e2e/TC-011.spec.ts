import { test, expect } from '@playwright/test';
import { activeStudent, api, clearThrottles, evidence, freshEmail, GV_VIEW, newStudent, seedGvPage, signIn } from './helpers';

test.use({ viewport: GV_VIEW });

test('[001:AC-3.3] TC-011 Một thông báo chung cho e-mail lạ, sai mật khẩu, HV chưa kích hoạt, HV đã xóa', async ({ page, browser }) => {
  const { ctx, page: gv } = await seedGvPage(browser);
  const pending = await newStudent(gv, { email: freshEmail('p') });
  const deleted = await activeStudent(gv);
  await api(gv, 'DELETE', `/api/students/${deleted.id}`, undefined, 204);
  await ctx.close();

  await page.goto('/dang-nhap');
  await clearThrottles(page);
  const attempts: [string, string][] = [
    [freshEmail('khongco'), 'Matkhau123'],
    ['lan@sat.dev', 'SaiMatKhau9'],
    [pending.email, 'Matkhau123'],
    [deleted.email, deleted.password!],
  ];
  let n = 0;
  for (const [email, pw] of attempts) {
    await signIn(page, email, pw);
    await expect(page.getByText('Email hoặc mật khẩu không đúng.')).toHaveCount(1);
    await expect(page).toHaveURL(/\/dang-nhap/);
    await evidence(page, 'TC-011', ++n);
  }
  await clearThrottles(page);
});
