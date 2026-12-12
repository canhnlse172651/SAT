import { expect, test } from '@playwright/test';
import {
  S08,
  T22,
  a05,
  api,
  clockTo,
  curriculum,
  gvPage,
  hvPage,
  newClass,
  seedHv,
  shot,
  stdExam,
  useItCleanup,
  vn,
} from './helpers';

useItCleanup();

test('TC088 [006:AC-7.1] [006:AC-3.7] [006:AC-7.7] [006:AC-16.2] [003:AC-14.3] [003:AC-13.8] Giao bài thi cho lớp "Sắp bắt đầu" (bắt đầu sau giờ đóng) → GV thấy cảnh báo, HV lớp đó không thấy bài thi ở S02/S07, link trực tiếp → A05', async ({
  browser,
}) => {
  const { page: gv } = await gvPage(browser);
  const ids = await seedHv(gv);
  const { cur } = await curriculum(gv, 'HSK1 Giao tiếp IT-H07');
  const toi = await newClass(gv, 'Lớp HSK1-H07 Tối', cur, [ids.hv3], '2026-11-05');
  const NAME = 'Kiểm tra giữa kỳ HSK1 IT-H07';
  const draft = await api<any>(gv, 'POST', '/api/exams', {
    name: NAME,
    content: stdExam(),
    classIds: [],
    opensAt: vn('2026-10-31', '09:00').toISOString(),
    durationMin: 45,
    closesAt: vn('2026-10-31', '11:00').toISOString(),
  });

  // 1. T22: "Chọn lớp…" → "Lớp HSK1-H07 Tối", "Lên lịch".
  await gv.goto(T22(draft.id));
  await gv.getByRole('button', { name: 'Chọn lớp…' }).click();
  await gv.getByRole('group', { name: 'Chọn lớp được giao' }).getByText(toi.name).click();
  await gv.getByRole('button', { name: 'Lên lịch' }).click();
  await expect(gv.getByRole('status').filter({ hasText: 'Đã lên lịch' })).toHaveText(
    'Đã lên lịch · mở lúc 09:00 31/10/2026',
  );
  await expect(
    gv.getByText(
      'Lớp Lớp HSK1-H07 Tối bắt đầu sau giờ đóng — học viên lớp này sẽ không làm được bài thi.',
    ),
  ).toBeVisible();
  await shot(gv, 'TC088', 1);

  // 2. 09:05 — hv3: S01 → "Lớp HSK1-H07 Tối" (S02).
  await clockTo(gv, vn('2026-10-31', '09:05:00'));
  const hv = (await hvPage(browser, ids.hv3)).page;
  await hv.goto('/hv');
  await hv
    .getByRole('link', { name: new RegExp(toi.name) })
    .first()
    .click();
  await expect(
    hv.getByText('Lớp sẽ bắt đầu vào ngày 05/11/2026. Nội dung sẽ mở từ ngày này.'),
  ).toBeVisible();
  await expect(hv.getByText(toi.name).first()).toBeVisible();
  await expect(hv.getByRole('link', { name: /Bài thi của lớp/ })).toHaveCount(0);
  await shot(hv, 'TC088', 2);

  // 3. Tab "Bài thi" (S07).
  await hv
    .getByRole('navigation', { name: 'Thanh tab' })
    .getByRole('link', { name: 'Bài thi' })
    .click();
  await expect(hv.getByText('Chưa có bài thi nào.')).toBeVisible();
  await expect(hv.getByText(NAME)).toHaveCount(0);
  await shot(hv, 'TC088', 3);

  // 4. S08 by its link.
  await hv.goto(S08(draft.id));
  await expect(a05(hv)).toBeVisible();
  await expect(hv.getByText('Không tìm thấy nội dung').first()).toBeVisible();
  await expect(hv.getByText(NAME)).toHaveCount(0);
  await expect(hv.getByText('你好?')).toHaveCount(0);
  await shot(hv, 'TC088', 4);
});
