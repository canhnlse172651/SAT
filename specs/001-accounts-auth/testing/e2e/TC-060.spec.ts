import { test, expect } from '@playwright/test';
import { activeStudent, evidence, newGvPage, signedInPage } from './helpers';

const HINT = 'Bạn đang dùng mật khẩu được gửi qua email. Hãy đổi sang mật khẩu của riêng bạn.';

test('[001:AC-15.1] [001:AC-15.5] TC-060 HV đổi mật khẩu ở S10: gợi ý đổi mật khẩu, phiên khác kết thúc, gợi ý biến mất', async ({ browser }) => {
  const g = await newGvPage(browser, 'Cô Gợi Ý');
  const hv = await activeStudent(g.page, { name: 'Vừa Kích Hoạt' });
  await g.ctx.close();
  const one = await signedInPage(browser, hv.email, hv.password!);
  const two = await signedInPage(browser, hv.email, hv.password!);

  // 1. tab "Tài khoản" (S10): the hint
  await one.page.getByRole('navigation', { name: 'Thanh tab' }).getByRole('link', { name: 'Tài khoản' }).click();
  await expect(one.page).toHaveURL(/\/hv\/ho-so$/);
  await expect(one.page.getByText(HINT)).toBeVisible();
  // a hint only: the other functions stay available
  await expect(one.page.getByRole('navigation', { name: 'Thanh tab' }).getByRole('link', { name: 'Lớp của tôi' })).toBeEnabled();
  await evidence(one.page, 'TC-060', 1);

  // 2. change the password
  await one.page.getByRole('status').filter({ hasText: HINT }).getByRole('button', { name: 'Đổi mật khẩu' }).click();
  const dlg = one.page.getByRole('dialog', { name: 'Đổi mật khẩu' });
  await dlg.getByRole('textbox', { name: 'Mật khẩu hiện tại', exact: true }).fill(hv.password!);
  await dlg.getByRole('textbox', { name: 'Mật khẩu mới', exact: true }).fill('RiengToi2026');
  await dlg.getByRole('textbox', { name: 'Xác nhận mật khẩu mới', exact: true }).fill('RiengToi2026');
  await dlg.getByRole('button', { name: 'Lưu mật khẩu' }).click();
  await expect(one.page.getByText('Đã đổi mật khẩu thành công.')).toBeVisible();
  await evidence(one.page, 'TC-060', 2);

  // 3. context 2 acts
  await two.page.getByRole('navigation', { name: 'Thanh tab' }).getByRole('link', { name: 'Tài khoản' }).click();
  await expect(two.page).toHaveURL(/\/dang-nhap/, { timeout: 15_000 });
  await evidence(two.page, 'TC-060', 3);

  // 4. reload S10: no hint
  await one.page.reload();
  await expect(one.page.getByRole('heading', { name: 'Thông tin cá nhân' })).toBeVisible();
  await expect(one.page.getByText(HINT)).toHaveCount(0);
  await evidence(one.page, 'TC-060', 4);
  await one.ctx.close();
  await two.ctx.close();
});
