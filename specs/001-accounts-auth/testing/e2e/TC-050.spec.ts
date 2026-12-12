import { test, expect } from '@playwright/test';
import { activeStudent, evidence, freshEmail, loginApi, newPage, passwordOf, row, seedGvPage, signedInPage, T11, waitMails, clearThrottles } from './helpers';

test('[001:AC-12.1] [001:AC-12.5] [001:AC-17.2] [001:AC-18.1] TC-050 GV đặt lại mật khẩu HV đang đăng nhập: hộp thoại, thư, HV bị đăng xuất', async ({ browser }) => {
  const { ctx, page } = await seedGvPage(browser);
  const email = freshEmail('lehoa');
  const hv = await activeStudent(page, { name: 'Lê Hoa', email });
  const two = await signedInPage(browser, email, hv.password!);
  await expect(two.page).toHaveURL(/\/hv$/);

  // 1. "Đặt lại mật khẩu" on the row
  await page.goto(T11);
  await page.getByRole('searchbox', { name: 'Tìm học viên' }).fill(email);
  const r = row(page, email);
  await r.getByRole('button', { name: 'Đặt lại mật khẩu Lê Hoa' }).click();
  const dlg = page.getByRole('alertdialog');
  await expect(dlg).toContainText('Lê Hoa');
  await expect(dlg).toContainText(email);
  await expect(dlg).toContainText('Học viên sẽ bị đăng xuất khỏi mọi thiết bị.');
  await expect(dlg).toContainText('Mật khẩu mới sẽ được gửi tới email của học viên.');
  await evidence(page, 'TC-050', 1);

  // 2. confirm
  await dlg.getByRole('button', { name: 'Đặt lại mật khẩu' }).click();
  await expect(page.getByText(`Mật khẩu mới đang được gửi tới ${email}.`)).toBeVisible();
  await expect(r.getByText('Đang gửi email', { exact: true })).toBeVisible();
  await expect(r.getByText('Đã kích hoạt', { exact: true })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(`Đã gửi email mật khẩu mới tới ${email}.`)).toBeVisible();
  const [mail] = await waitMails(page, email, 'new_password');
  const pw = passwordOf(mail!);
  await expect(page.getByRole('main')).not.toContainText(pw);
  await evidence(page, 'TC-050', 2);
  expect(mail!.subject).toBe('[SAT] Mật khẩu mới cho tài khoản của bạn');
  const t = mail!.text;
  expect(t).toContain('Chào Lê Hoa,');
  expect(t).toContain('Giáo viên Cô Lan đã đặt lại mật khẩu tài khoản SAT của bạn. Mật khẩu cũ không còn dùng được.');
  expect(t).toContain(`Email đăng nhập: ${email}`);
  expect(pw).toMatch(/^[A-Za-z0-9]{10}$/);
  expect(mail!.html).toMatch(/<a [^>]*href="[^"]*\/dang-nhap"[^>]*>Đăng nhập<\/a>/);
  expect(t).toContain('Nếu bạn không đề nghị đặt lại mật khẩu, hãy liên hệ giáo viên của bạn.');
  expect(t.trim().split('\n').at(-1)).toBe('Đây là thư tự động, vui lòng không trả lời.');

  // 3. context 2: the HV taps a tab
  await two.page.getByRole('navigation', { name: 'Thanh tab' }).getByRole('link', { name: 'Tài khoản' }).click();
  await expect(two.page).toHaveURL(/\/dang-nhap/, { timeout: 15_000 });
  await expect(two.page.getByText('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.')).toBeVisible();
  await evidence(two.page, 'TC-050', 3);
  await two.ctx.close();

  // 4. old password refused, new one works
  const p = await newPage(browser);
  await p.page.goto('/dang-nhap');
  await clearThrottles(p.page);
  expect((await loginApi(p.page, email, hv.password!)).status).toBe(401);
  expect((await loginApi(p.page, email, pw)).status).toBe(200);
  await p.ctx.close();
  await ctx.close();
});
