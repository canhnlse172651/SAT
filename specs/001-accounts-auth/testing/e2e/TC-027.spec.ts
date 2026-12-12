import { test, expect } from '@playwright/test';
import { evidence, freshEmail, newStudent, passwordOf, row, seedGvPage, T11, waitMails } from './helpers';

test('[001:AC-7.1] [001:AC-17.1] [001:AC-17.4] [001:AC-18.1] TC-027 Kích hoạt một HV: trạng thái, thông báo và thư kích hoạt', async ({ browser }) => {
  const { ctx, page } = await seedGvPage(browser);
  const email = freshEmail('an');
  const hv = await newStudent(page, { name: 'Nguyễn Văn An', email, phone: '0912345678', note: 'Ghi chú bí mật TC027' });
  await page.goto(T11);
  await page.getByRole('searchbox', { name: 'Tìm học viên' }).fill(email);
  const r = row(page, email);
  await expect(r).toHaveCount(1);
  await r.getByRole('button', { name: 'Kích hoạt Nguyễn Văn An' }).click();
  await expect(page.getByText(`Đang gửi email đăng nhập tới ${email}…`)).toBeVisible();
  await expect(r.getByText('Đang gửi email', { exact: true })).toBeVisible();
  await evidence(page, 'TC-027', 1);
  await expect(r.getByText('Đã kích hoạt', { exact: true })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(`Đã gửi email đăng nhập tới ${email}.`)).toBeVisible();
  await evidence(page, 'TC-027', 2);

  const [mail] = await waitMails(page, hv.email, 'activation');
  expect(mail!.fromName).toBe('SAT');
  expect(mail!.subject).toBe('[SAT] Tài khoản học tập của bạn đã sẵn sàng');
  const t = mail!.text;
  expect(t).toContain('Chào Nguyễn Văn An,');
  expect(t).toContain('Giáo viên Cô Lan đã tạo cho bạn một tài khoản học tập trên SAT.');
  expect(t).toContain(`Email đăng nhập: ${email}`);
  expect(passwordOf(mail!)).toMatch(/^[A-Za-z0-9]{10}$/);
  expect(mail!.html).toMatch(/<a [^>]*href="[^"]*\/dang-nhap"[^>]*>Đăng nhập<\/a>/);
  expect(t).toContain('Bạn có thể đổi mật khẩu bất kỳ lúc nào trong mục Hồ sơ của tôi.');
  expect(t).toContain('Nếu bạn không biết giáo viên này, hãy bỏ qua thư này.');
  expect(t.trim().split('\n').at(-1)).toBe('Đây là thư tự động, vui lòng không trả lời.');
  for (const body of [t, mail!.html]) {
    expect(body).not.toContain('0912345678');
    expect(body).not.toContain('Ghi chú bí mật TC027');
    expect(body).not.toContain('lan@sat.dev');
  }
  await ctx.close();
});
