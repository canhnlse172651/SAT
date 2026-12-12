import { test, expect } from '@playwright/test';
import { clearThrottles, evidence, freshEmail, GV_VIEW, newGvPage, signedInPage } from './helpers';

test('[001:AC-15.3] TC-062 Sai mật khẩu hiện tại 5 lần (đổi mật khẩu + đổi email) kết thúc phiên', async ({ browser }) => {
  const reg = await newGvPage(browser, 'Cô Năm Lần Sai');
  const gv = reg.gv;
  await reg.ctx.close();
  const { ctx, page } = await signedInPage(browser, gv.email, gv.password, GV_VIEW);
  await page.goto('/gv/tai-khoan');
  const pwCard = page.getByRole('region', { name: 'Đổi mật khẩu' });
  const mailCard = page.getByRole('region', { name: 'Đổi email đăng nhập' });
  const wrongPw = async () => {
    await pwCard.getByRole('textbox', { name: 'Mật khẩu hiện tại', exact: true }).fill('SaiHienTai1');
    await pwCard.getByRole('textbox', { name: 'Mật khẩu mới', exact: true }).fill('MatKhauMoi9');
    await pwCard.getByRole('textbox', { name: 'Xác nhận mật khẩu', exact: true }).fill('MatKhauMoi9');
    await pwCard.getByRole('button', { name: 'Đổi mật khẩu' }).click();
  };
  const wrongMail = async () => {
    await mailCard.getByRole('textbox', { name: 'Email mới', exact: true }).fill(freshEmail('sai'));
    await mailCard.getByRole('textbox', { name: 'Mật khẩu hiện tại', exact: true }).fill('SaiHienTai1');
    await mailCard.getByRole('button', { name: 'Đổi email' }).click();
  };
  // 1. attempts 1–4
  for (const [k, attempt, card] of [
    [1, wrongPw, pwCard],
    [2, wrongPw, pwCard],
    [3, wrongMail, mailCard],
    [4, wrongMail, mailCard],
  ] as const) {
    await attempt();
    await expect(card.getByText('Mật khẩu hiện tại không đúng.')).toBeVisible();
    await expect(page).toHaveURL(/\/gv\/tai-khoan$/);
    if (k === 4) await evidence(page, 'TC-062', 1);
  }
  // attempt 5
  await wrongPw();
  await expect(page).toHaveURL(/\/dang-nhap/, { timeout: 15_000 });
  await expect(page.getByText('Bạn đã nhập sai mật khẩu quá nhiều lần. Vui lòng đăng nhập lại.')).toBeVisible();
  await evidence(page, 'TC-062', 2);
  await ctx.close();

  // 2. sign in again with the old password
  const again = await signedInPage(browser, gv.email, gv.password, GV_VIEW);
  await expect(again.page).toHaveURL(/\/gv(\/|$)/);
  await evidence(again.page, 'TC-062', 3);
  await clearThrottles(again.page);
  await again.ctx.close();
});
