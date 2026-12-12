import { test, expect } from '@playwright/test';
import { evidence, GV_VIEW, newGvPage, newPage, requestReset, RESET_REQUESTED, resetPathOf, signIn, T11, waitMails } from './helpers';

test('[001:AC-6.2] [001:AC-6.5] [001:AC-17.3] TC-024 GV đặt lại mật khẩu qua A03: thư, mật khẩu mới, phiên cũ kết thúc', async ({ browser }) => {
  // context 2: the GV signed in (just registered as "Cô Reset")
  const two = await newGvPage(browser, 'Cô Reset');
  await two.page.goto(T11);
  await expect(two.page.getByRole('heading', { name: 'Học viên', level: 1 })).toBeVisible();

  const one = await newPage(browser, GV_VIEW);
  await requestReset(one.page, two.gv.email);
  await expect(one.page.getByText(RESET_REQUESTED)).toBeVisible();

  const [mail] = await waitMails(one.page, two.gv.email, 'gv_password_reset');
  expect(mail!.subject).toBe('[SAT] Đặt lại mật khẩu của bạn');
  expect(mail!.text).toContain('Chào Cô Reset,');
  expect(mail!.text).toContain('Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản giáo viên SAT của bạn.');
  expect(mail!.html).toMatch(/<a [^>]*href="[^"]*\/quen-mat-khau\?token=[^"]+"[^>]*>Đặt lại mật khẩu<\/a>/);
  expect(mail!.text).toContain('Liên kết có hiệu lực trong 60 phút và chỉ dùng được một lần.');
  expect(mail!.text).toContain('Nếu bạn không yêu cầu, hãy bỏ qua thư này. Mật khẩu của bạn sẽ không thay đổi.');

  // 3. open the link, new password twice
  await one.page.goto(resetPathOf(mail!));
  await one.page.getByRole('textbox', { name: 'Mật khẩu mới', exact: true }).fill('MatKhauMoi789');
  await one.page.getByRole('textbox', { name: 'Xác nhận mật khẩu', exact: true }).fill('MatKhauMoi789');
  await one.page.getByRole('button', { name: 'Đặt lại mật khẩu' }).click();
  await expect(one.page).toHaveURL(/\/dang-nhap/);
  await expect(one.page.getByText('Đặt lại mật khẩu thành công. Vui lòng đăng nhập bằng mật khẩu mới.')).toBeVisible();
  await evidence(one.page, 'TC-024', 1);

  // 4. context 2 acts on T11 → back to A01
  await two.page.getByRole('searchbox', { name: 'Tìm học viên' }).fill('abc');
  await expect(two.page).toHaveURL(/\/dang-nhap/, { timeout: 15_000 });
  await evidence(two.page, 'TC-024', 2);

  // 5. sign in with the new password → T01
  await signIn(one.page, two.gv.email, 'MatKhauMoi789');
  await expect(one.page).toHaveURL(/\/gv(\/|$)/);
  await expect(one.page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible();
  await expect.soft(one.page, 'AC-6.5: → T01 (/gv) — D-REL-1').toHaveURL(/\/gv$/);
  await evidence(one.page, 'TC-024', 3);
  await one.ctx.close();
  await two.ctx.close();
});
