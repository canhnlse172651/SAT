import { test, expect } from '@playwright/test';
import { evidence, GV_VIEW, newGvPage, signedInPage, T11 } from './helpers';

test('[001:AC-15.1] [001:AC-15.5] TC-059 GV đổi mật khẩu ở T17: giữ phiên hiện tại, kết thúc phiên khác', async ({ browser }) => {
  const reg = await newGvPage(browser, 'Cô Hai Phiên');
  const gv = reg.gv;
  await reg.ctx.close();
  const one = await signedInPage(browser, gv.email, gv.password, GV_VIEW);
  const two = await signedInPage(browser, gv.email, gv.password, GV_VIEW);

  // 1. context 1: T17 → "Đổi mật khẩu"
  await one.page.goto('/gv/tai-khoan');
  const card = one.page.getByRole('region', { name: 'Đổi mật khẩu' });
  await card.getByRole('textbox', { name: 'Mật khẩu hiện tại', exact: true }).fill(gv.password);
  await card.getByRole('textbox', { name: 'Mật khẩu mới', exact: true }).fill('MatKhauMoi456');
  await card.getByRole('textbox', { name: 'Xác nhận mật khẩu', exact: true }).fill('MatKhauMoi456');
  await card.getByRole('button', { name: 'Đổi mật khẩu' }).click();
  await expect(one.page.getByText('Đã đổi mật khẩu thành công.')).toBeVisible();
  await evidence(one.page, 'TC-059', 1);

  // 2. context 1 opens T11
  await one.page.getByRole('navigation', { name: 'Điều hướng chính' }).getByRole('link', { name: 'Học viên' }).click();
  await expect(one.page).toHaveURL(new RegExp(`${T11}$`));
  await expect(one.page.getByRole('heading', { name: 'Học viên', level: 1 })).toBeVisible();

  // 3. context 2 acts
  await two.page.getByRole('navigation', { name: 'Điều hướng chính' }).getByRole('link', { name: 'Học viên' }).click();
  await expect(two.page).toHaveURL(/\/dang-nhap/, { timeout: 15_000 });
  await evidence(two.page, 'TC-059', 2);
  await one.ctx.close();
  await two.ctx.close();
});
