import { expect, test } from '@playwright/test';
import {
  LESSON,
  S05,
  T11,
  choose,
  curriculum,
  goToQuestion,
  gvPage,
  hvPage,
  newClass,
  newStudent,
  outbox,
  s05,
  saveStatus,
  setDeadline,
  setRow,
  shot,
  t11Action,
  t11Row,
  uiLogin,
  useCleanup,
} from './helpers';

useCleanup();

const LOCKED = 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ giáo viên của bạn.';

test('TC072 [001:AC-12.2] [001:AC-12.3] [001:AC-12.4] [005:AC-14.7] [005:AC-17.5] Khóa HV đang làm S05 → A01 thông báo khóa, câu trả lời đã lưu giữ; mở khóa → đăng nhập bằng mật khẩu cũ, "Tiếp tục làm" thấy câu cũ', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  const g = await curriculum(gv, 'G02');
  const nam = await newStudent(gv, 'Lê Văn Nam', 'g.le.van.nam@sat.dev');
  const cls = await newClass(gv, g.cur, [nam.id], 'Lớp HSK1-G02 Sáng');
  await setDeadline(gv, cls.id, g.set, '2026-11-05');
  const hv = await hvPage(browser, nam.id);
  const main = s05(hv);
  await hv.goto(S05(cls.id, g.set));
  await main.getByRole('button', { name: 'Bắt đầu làm' }).click();
  await choose(hv, 'Xin chào');
  await expect(saveStatus(hv)).toHaveText('Đã lưu');
  await goToQuestion(hv, 2);
  await hv.waitForTimeout(1200);

  // 1. Lock.
  await gv.goto(T11);
  await t11Action(gv, 'Khóa tài khoản', 'Lê Văn Nam');
  await gv.getByRole('alertdialog').getByRole('button', { name: 'Khóa tài khoản' }).click();
  await expect(t11Row(gv, 'Lê Văn Nam')).toContainText('Đã khóa');
  await shot(gv, 'TC072', 1);

  // 2. The HV chooses "Cảm ơn" on Câu 2.
  await choose(hv, 'Cảm ơn');
  await expect(hv).toHaveURL(/\/dang-nhap/, { timeout: 10_000 });
  await expect(hv.getByText(LOCKED)).toBeVisible();
  await shot(hv, 'TC072', 2);

  // 3. Unlock.
  await t11Action(gv, 'Mở khóa', 'Lê Văn Nam');
  await expect(t11Row(gv, 'Lê Văn Nam')).toContainText('Đã kích hoạt');
  await shot(gv, 'TC072', 3);

  // 4. Sign in with the current password at A01.
  await hv.goto('/dang-nhap');
  await uiLogin(hv, nam.email, nam.password);
  await expect(hv).toHaveURL(/\/hv\/?$/);
  await expect(hv).toHaveTitle(/Lớp của tôi/);
  await expect(hv.getByText(/Đổi mật khẩu/)).toHaveCount(0);
  await shot(hv, 'TC072', 4);

  // 5. Class → Bài 1 → tab Bài tập → set → "Tiếp tục làm" → Câu 1.
  await hv.getByRole('link', { name: /Lớp HSK1-G02 Sáng/ }).click();
  await hv.getByRole('link', { name: new RegExp(LESSON) }).click();
  await hv.getByRole('tab', { name: /Bài tập/ }).click();
  await expect(setRow(hv)).toContainText('Đang làm');
  await setRow(hv).click();
  await main.getByRole('button', { name: 'Tiếp tục làm' }).click();
  await goToQuestion(hv, 1);
  await expect(hv.getByRole('radio', { name: /Xin chào$/ })).toBeChecked();
  await goToQuestion(hv, 2);
  await expect(hv.getByRole('radio', { checked: true })).toHaveCount(0);
  await shot(hv, 'TC072', 5);

  // 6. No new-password mail.
  expect(await outbox(gv, nam.email, 'new_password')).toHaveLength(0);
});
