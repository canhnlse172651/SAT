import { expect, test } from '@playwright/test';
import {
  S07,
  T04,
  T22,
  card,
  clockTo,
  curriculum,
  gvPage,
  hvPage,
  newClass,
  scheduledExam,
  seedHv,
  shot,
  useItCleanup,
  vn,
} from './helpers';

useItCleanup();

test('TC092 [003:AC-11.5] [003:AC-11.1] [006:AC-7.1] [006:AC-7.7] Xóa lớp chưa có bài nộp → lớp biến khỏi "Lớp được giao" của T22, lớp còn lại giữ nguyên; HV của lớp bị xóa không còn thấy bài thi', async ({
  browser,
}) => {
  const { page: gv } = await gvPage(browser);
  const ids = await seedHv(gv);
  const { cur } = await curriculum(gv, 'HSK1 Giao tiếp IT-H11');
  const sang = await newClass(gv, 'Lớp HSK1-H11 Sáng', cur, [ids.hv3]);
  const chieu = await newClass(gv, 'Lớp HSK1-H11 Chiều', cur, [ids.hv1]);
  const NAME = 'Kiểm tra giữa kỳ HSK1 IT-H11';
  const ex = await scheduledExam(gv, {
    name: NAME,
    classIds: [sang.id, chieu.id],
    opensAt: vn('2026-10-31', '09:00'),
    dur: 45,
    closesAt: vn('2026-10-31', '11:00'),
  });

  // 1. T04 Sáng → "Xóa lớp".
  await gv.goto(T04(sang.id));
  await gv.getByRole('button', { name: 'Xóa lớp' }).click();
  await expect(
    gv.getByText('Xóa lớp Lớp HSK1-H11 Sáng? Lớp có 1 học viên. Thao tác này không thể hoàn tác.', {
      exact: true,
    }),
  ).toBeVisible();
  await shot(gv, 'TC092', 1);

  // 2. Confirm.
  await gv.getByRole('alertdialog').getByRole('button', { name: 'Xóa lớp' }).click();
  await expect(gv).toHaveURL(/\/gv\/lop-hoc$/);
  await expect(gv.getByText('Đã xóa lớp «Lớp HSK1-H11 Sáng»', { exact: true })).toBeVisible();
  await expect(gv.getByRole('link', { name: sang.name, exact: true })).toHaveCount(0);
  await shot(gv, 'TC092', 2);

  // 3. T22 of the exam.
  await gv.goto(T22(ex.id));
  await expect(gv.getByRole('button', { name: `Bỏ lớp ${chieu.name}` })).toBeVisible();
  await expect(gv.locator('.xm-chip')).toHaveCount(1);
  await expect(gv.locator('.xm-chip')).toHaveText(chieu.name);
  await expect(gv.getByLabel('Tên bài thi')).toHaveValue(NAME);
  await expect(gv.getByRole('region', { name: /^Câu \d+$/ })).toHaveCount(2);
  await expect(gv.getByLabel('Giờ mở')).toHaveValue('31/10/2026 09:00');
  await expect(gv.getByLabel('Thời lượng (phút)')).toHaveValue('45');
  await expect(gv.getByLabel('Giờ đóng')).toHaveValue('31/10/2026 11:00');
  await shot(gv, 'TC092', 3);

  // 4. 09:05 — hv3: S01 then S07.
  await clockTo(gv, vn('2026-10-31', '09:05:00'));
  const hv3 = (await hvPage(browser, ids.hv3)).page;
  await hv3.goto('/hv');
  await expect(hv3.locator('[data-screen="S01"], main').first()).toBeVisible();
  await expect(hv3.getByText(sang.name)).toHaveCount(0);
  await shot(hv3, 'TC092', '4a');
  await hv3.goto(S07);
  await expect(hv3.getByText('Chưa có bài thi nào.')).toBeVisible();
  await shot(hv3, 'TC092', 4);

  // 5. hv1: S07.
  const hv1 = (await hvPage(browser, ids.hv1)).page;
  await hv1.goto(S07);
  const row = card(hv1, NAME);
  await expect(row).toContainText(chieu.name);
  await expect(row).toContainText('Đang mở · đóng lúc 11:00 31/10/2026');
  await expect(row.getByRole('button', { name: 'Vào thi' })).toBeVisible();
  await shot(hv1, 'TC092', 5);
});
