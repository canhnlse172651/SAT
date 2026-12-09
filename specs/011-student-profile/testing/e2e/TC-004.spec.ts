import { expect, test } from '@playwright/test';
import { S10, closeAll, evidence, hvPage, newGv, student, watch } from './part-a';

test.afterEach(closeAll);

test('[011:AC-1.2] [011:AC-1.3] [011:AC-1.4] TC-004 "Thông tin cá nhân" read-only, no note or account status; "Chưa có" phone', async ({ browser }) => {
  test.setTimeout(180_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một', { phone: '0912345678', note: 'nhắc học bài' });
  const hv2 = await student(gv.page, 'Học viên Hai');

  // 1. hv1 opens S10
  const a = await hvPage(browser, hv1.id);
  const errors = watch(a.page);
  await a.page.goto(S10);
  const s10 = a.page.locator('[data-screen="S10"]');
  const info = s10.getByRole('region', { name: 'Thông tin cá nhân' });
  await expect(info).toBeVisible();
  await expect(info.locator('dt')).toHaveText(['Họ tên', 'Email đăng nhập', 'Số điện thoại']);
  await expect(info.locator('dd')).toHaveText(['Học viên Một', hv1.email, '0912345678']);
  await expect(info.getByText('Liên hệ giáo viên nếu cần thay đổi thông tin.', { exact: true })).toBeVisible();
  // read only: no field, no edit button in the block, nothing editable on S10 for the three values
  await expect(info.locator('input, textarea, select, [contenteditable="true"]')).toHaveCount(0);
  await expect(info.getByRole('button')).toHaveCount(0);
  await expect(s10.getByRole('button', { name: /Sửa|Chỉnh sửa|Đổi (họ tên|email|số điện thoại)/i })).toHaveCount(0);
  await expect(s10.getByRole('textbox')).toHaveCount(0);
  // no GV note, no activation / account status
  const text = await s10.innerText();
  expect(text).not.toContain('nhắc học bài');
  for (const status of ['Đã kích hoạt', 'Chưa kích hoạt', 'Đang gửi email', 'Gửi email thất bại', 'Đã khóa', 'Trạng thái'])
    expect(text, `S10 shows no "${status}"`).not.toContain(status);
  await evidence(a.page, 'TC-004', 1);

  // 2. hv2 opens S10: no phone → "Chưa có"
  const b = await hvPage(browser, hv2.id);
  await b.page.goto(S10);
  const info2 = b.page.locator('[data-screen="S10"]').getByRole('region', { name: 'Thông tin cá nhân' });
  await expect(info2.locator('dd')).toHaveText(['Học viên Hai', hv2.email, 'Chưa có']);
  await evidence(b.page, 'TC-004', 2);
  expect(errors, 'no console / server errors').toEqual([]);
});
