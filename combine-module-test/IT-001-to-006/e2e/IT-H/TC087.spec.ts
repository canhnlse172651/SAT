import { expect, test } from '@playwright/test';
import {
  S07,
  T11,
  T16,
  activatedStudent,
  card,
  clockTo,
  curriculum,
  ensureGv,
  gvPage,
  hvPage,
  mailedPassword,
  newClass,
  newPage,
  HV_VIEW,
  pick,
  savedLine,
  scheduledExam,
  shot,
  startOnScreen,
  uiLogin,
  useItCleanup,
  vn,
} from './helpers';

useItCleanup();

test('TC087 [001:AC-12.2] [001:AC-12.3] [001:AC-12.4] [006:AC-12.1] [006:AC-15.2] HV bị khóa khi đang thi → A01 thông báo khóa, lượt tự nộp khi hết giờ, T16 "Đã nộp" + "Nộp tự động"; mở khóa thấy kết quả', async ({
  browser,
}) => {
  const { page: gv } = await gvPage(browser);
  const HA = 'Lê Thu Hà';
  const EMAIL = 'h.le.thu.ha@sat.dev';
  const ha = await activatedStudent(gv, HA, EMAIL);
  const password = await mailedPassword(gv, EMAIL);
  const { cur } = await curriculum(gv, 'HSK1 Giao tiếp IT-H06');
  const sang = await newClass(gv, 'Lớp HSK1-H06 Sáng', cur, [ha]);
  await newClass(gv, 'Lớp HSK1-H06 Chiều', cur, []);
  const NAME = 'Kiểm tra giữa kỳ HSK1 IT-H06';
  const ex = await scheduledExam(gv, {
    name: NAME,
    classIds: [sang.id],
    opensAt: vn('2026-10-31', '09:00'),
    dur: 45,
    closesAt: vn('2026-10-31', '11:00'),
  });

  // 1. 09:00:30 — Lê Thu Hà starts, Câu 1 "Xin chào", saved.
  await clockTo(gv, vn('2026-10-31', '09:00:30'));
  const hv = (await hvPage(browser, ha)).page;
  await startOnScreen(hv, NAME);
  await pick(hv, 1, 'Xin chào');
  await expect(savedLine(hv)).toBeVisible({ timeout: 15_000 });
  await shot(hv, 'TC087', 1);

  // 2. GV T11: "Khóa tài khoản Lê Thu Hà", confirm.
  await ensureGv(gv);
  await gv.goto(T11);
  await gv.getByRole('button', { name: `Khóa tài khoản ${HA}` }).click();
  await gv.getByRole('alertdialog').getByRole('button', { name: 'Khóa tài khoản' }).click();
  const gvRow = gv.locator('tbody tr', { hasText: EMAIL });
  await expect(gvRow).toContainText('Đã khóa');
  await shot(gv, 'TC087', 2);

  // 3. The HV answers Câu 2 "Cảm ơn": not saved, sent to A01 with the lock message.
  await pick(hv, 2, 'Cảm ơn');
  await expect(hv).toHaveURL(/\/dang-nhap/, { timeout: 15_000 });
  await expect(
    hv.getByText('Tài khoản của bạn đã bị khóa. Vui lòng liên hệ giáo viên của bạn.'),
  ).toBeVisible();
  await shot(hv, 'TC087', 3);

  // 4. 09:46:00 — GV T16 of class Sáng.
  await clockTo(gv, vn('2026-10-31', '09:46:00'));
  await ensureGv(gv);
  await gv.goto(T16(ex.id, sang.id));
  const r = gv.locator('tbody tr', { hasText: HA });
  await expect(r).toContainText('Đã nộp');
  await expect(r).toContainText('50/100');
  await expect(r).toContainText('Nộp tự động');
  await shot(gv, 'TC087', 4);

  // 5. GV "Mở khóa Lê Thu Hà"; the HV signs in again with her password and opens S07.
  await gv.goto(T11);
  await gv.getByRole('button', { name: `Mở khóa ${HA}` }).click();
  const confirm = gv.getByRole('alertdialog');
  if (await confirm.isVisible().catch(() => false))
    await confirm.getByRole('button', { name: /Mở khóa/ }).click();
  await expect(gvRow).toContainText('Đã kích hoạt');
  const again = (await newPage(browser, HV_VIEW)).page;
  await uiLogin(again, EMAIL, password);
  await expect(again).toHaveURL(/\/hv/);
  await again.goto(S07);
  const row = card(again, NAME);
  await expect(row).toContainText('Đã nộp · 50/100');
  await expect(row.getByRole('button', { name: 'Xem kết quả' })).toBeVisible();
  await shot(again, 'TC087', 5);
});
