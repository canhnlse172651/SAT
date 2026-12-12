import { test, expect } from '@playwright/test';
import { evidence, seedGvPage, T11 } from './helpers';

const PREVIEW_NOTE = 'Mẫu xem trước. Mật khẩu ngẫu nhiên 10 ký tự chỉ có trong thư gửi học viên — giáo viên không xem được.';
const LAST = 'Đây là thư tự động, vui lòng không trả lời.';

test('[001:AC-17.5] [001:AC-17.6] TC-067 "Xem mẫu email": thư kích hoạt, thư mật khẩu mới, thư nhắc hạn nộp', async ({ browser }) => {
  const { ctx, page } = await seedGvPage(browser);
  await page.goto(T11);
  // 1. "Xem mẫu email"
  await page.getByRole('button', { name: 'Xem mẫu email' }).click();
  const drawer = page.getByRole('dialog', { name: 'Mẫu email tài khoản' });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole('button', { name: 'Đóng' }).first()).toBeVisible();
  // 2. "Thư kích hoạt"
  await drawer.getByRole('radio', { name: 'Thư kích hoạt' }).click();
  await expect(drawer).toContainText('Từ: SAT');
  await expect(drawer).toContainText(/Tới: \S+@\S+/);
  await expect(drawer).toContainText('[SAT] Tài khoản học tập của bạn đã sẵn sàng');
  await expect(drawer).toContainText('Giáo viên Cô Lan đã tạo cho bạn một tài khoản học tập trên SAT.');
  await expect(drawer).toContainText('Mật khẩu: ••••••••••');
  await expect(drawer).toContainText('Bạn có thể đổi mật khẩu bất kỳ lúc nào trong mục Hồ sơ của tôi.');
  await expect(drawer).toContainText('Nếu bạn không biết giáo viên này, hãy bỏ qua thư này.');
  await expect(drawer).toContainText(LAST);
  await expect(drawer).toContainText(PREVIEW_NOTE);
  await evidence(page, 'TC-067', 1);
  // "Thư mật khẩu mới"
  await drawer.getByRole('radio', { name: 'Thư mật khẩu mới' }).click();
  await expect(drawer).toContainText('[SAT] Mật khẩu mới cho tài khoản của bạn');
  await expect(drawer).toContainText('Giáo viên Cô Lan đã đặt lại mật khẩu tài khoản SAT của bạn. Mật khẩu cũ không còn dùng được.');
  await expect(drawer).toContainText('Mật khẩu mới: ••••••••••');
  await expect(drawer).toContainText('Nếu bạn không đề nghị đặt lại mật khẩu, hãy liên hệ giáo viên của bạn.');
  await expect(drawer).toContainText(LAST);
  await expect(drawer).toContainText(PREVIEW_NOTE);
  await expect(drawer).toContainText('Từ: SAT');
  await evidence(page, 'TC-067', 2);
  // "Thư nhắc hạn nộp"
  await drawer.getByRole('radio', { name: 'Thư nhắc hạn nộp' }).click();
  const reminder = page.getByRole('dialog', { name: 'Mẫu email nhắc hạn nộp' });
  await expect(reminder.getByRole('heading', { name: 'Mẫu email nhắc hạn nộp' })).toBeVisible();
  await expect(reminder).toContainText(/\[SAT\] Hôm nay là hạn nộp bài tập – \S/);
  await expect(reminder.getByText('Làm bài ngay', { exact: true })).toHaveCount(1);
  await expect(reminder).toContainText('Bạn vẫn nộp được sau hạn; bài nộp sẽ được ghi “Nộp muộn”.');
  await expect(reminder).toContainText(
    'Thư gửi lúc 08:00 ngày hạn nộp tới học viên đã kích hoạt chưa nộp bộ bài tập đó; nhiều bộ cùng hạn trong một lớp được gộp vào một thư.',
  );
  await expect(reminder).toContainText(LAST);
  await evidence(page, 'TC-067', 3);
  // 3. "Đóng"
  await reminder.getByRole('contentinfo').getByRole('button', { name: 'Đóng' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await ctx.close();
});
