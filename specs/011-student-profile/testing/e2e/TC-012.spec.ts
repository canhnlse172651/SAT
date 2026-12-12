import { expect, test } from '@playwright/test';
import { S10, closeAll, evidence, loginA01, mailedPassword, newCtx, newGv, student } from './part-a';

test.afterEach(closeAll);

const HINT = 'Bạn đang dùng mật khẩu được gửi qua email. Hãy đổi sang mật khẩu của riêng bạn.';

test('[011:AC-4.3] [011:AC-4.5] TC-012 e-mailed password hint; successful change keeps this session, ends the other', async ({ browser }) => {
  test.setTimeout(180_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const one = await newCtx(browser);
  const two = await newCtx(browser);
  await one.page.goto('/dang-nhap');
  const mailed = await mailedPassword(one.page, hv1.email);
  await loginA01(one.page, hv1.email, mailed);
  await expect(one.page).toHaveURL(/\/hv/);
  await two.page.goto('/dang-nhap');
  await loginA01(two.page, hv1.email, mailed);
  await expect(two.page).toHaveURL(/\/hv/);

  // 1. browser 1 opens S10: the hint + "Đổi mật khẩu"; the rest still works
  await one.page.goto(S10);
  const s10 = one.page.locator('[data-screen="S10"]');
  const hint = s10.locator('.pf-notice', { hasText: HINT });
  await expect(hint).toBeVisible();
  await expect(hint.getByRole('button', { name: 'Đổi mật khẩu' })).toBeVisible();
  // hint at the top of S10 (above the header)
  expect((await hint.boundingBox())!.y).toBeLessThan((await s10.locator('.pf-head').boundingBox())!.y);
  await expect(s10.getByRole('button', { name: 'Đổi ảnh đại diện' })).toBeEnabled();
  await s10.getByRole('button', { name: 'Đổi ảnh đại diện' }).click();
  await expect(one.page.getByRole('dialog', { name: 'Đổi ảnh đại diện' })).toBeVisible();
  await one.page.keyboard.press('Escape');
  await evidence(one.page, 'TC-012', 1);

  // 2. change the password successfully (from the hint's button)
  await hint.getByRole('button', { name: 'Đổi mật khẩu' }).click();
  const form = one.page.getByRole('dialog', { name: 'Đổi mật khẩu' });
  await form.getByLabel('Mật khẩu hiện tại', { exact: true }).fill(mailed);
  await form.getByLabel('Mật khẩu mới', { exact: true }).fill('RiengToi2026');
  await form.getByLabel('Xác nhận mật khẩu mới', { exact: true }).fill('RiengToi2026');
  await form.getByRole('button', { name: 'Lưu mật khẩu' }).click();
  await expect(one.page.getByText('Đã đổi mật khẩu thành công.', { exact: true })).toBeVisible();
  await expect(form).toHaveCount(0);
  await expect(one.page).toHaveURL(/\/hv\/ho-so$/);
  await expect(s10.getByText(HINT)).toHaveCount(0);
  await evidence(one.page, 'TC-012', 2);
  await s10.getByRole('region', { name: 'Bảo mật' }).getByRole('button', { name: /Đổi mật khẩu/ }).click();
  for (const l of ['Mật khẩu hiện tại', 'Mật khẩu mới', 'Xác nhận mật khẩu mới'])
    await expect(form.getByLabel(l, { exact: true })).toHaveValue('');
  await form.getByRole('button', { name: 'Hủy', exact: true }).click();
  // this session is kept
  await one.page.reload();
  await expect(one.page).toHaveURL(/\/hv\/ho-so$/);
  await expect(s10.getByRole('heading', { level: 1 })).toHaveText('Học viên Một');

  // 3. browser 2 reloads → A01
  await two.page.reload();
  await expect(two.page).toHaveURL(/\/dang-nhap/);
  await evidence(two.page, 'TC-012', 3);
});
