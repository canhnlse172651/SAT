import { expect, test } from '@playwright/test';
import {
  S02,
  S07,
  S08,
  T04,
  card,
  clockTo,
  curriculum,
  ensureGv,
  gvPage,
  hvPage,
  newClass,
  scheduledExam,
  seedHv,
  shot,
  useItCleanup,
  vn,
  api,
} from './helpers';

useItCleanup();

test('TC089 [006:AC-7.3] [006:AC-8.4] [003:AC-14.4] [003:AC-13.8] [003:AC-10.1] [003:AC-10.4] GV kết thúc lớp khi bài thi đang mở → S02 còn "Bài thi của lớp (1)", S07 "Lớp đã kết thúc — không thể vào thi."; mở lại lớp → "Vào thi"', async ({
  browser,
}) => {
  const { page: gv } = await gvPage(browser);
  const ids = await seedHv(gv);
  const { cur } = await curriculum(gv, 'HSK1 Giao tiếp IT-H08');
  const sang = await newClass(gv, 'Lớp HSK1-H08 Sáng', cur, [ids.hv1]);
  await newClass(gv, 'Lớp HSK1-H08 Chiều', cur, []);
  const NAME = 'Kiểm tra giữa kỳ HSK1 IT-H08';
  const ex = await scheduledExam(gv, {
    name: NAME,
    classIds: [sang.id],
    opensAt: vn('2026-10-31', '09:00'),
    dur: 45,
    closesAt: vn('2026-10-31', '11:00'),
  });

  // 1. 09:05 — T04 "Kết thúc lớp", confirm.
  await clockTo(gv, vn('2026-10-31', '09:05:00'));
  await ensureGv(gv);
  await gv.goto(T04(sang.id));
  await gv.getByRole('button', { name: 'Kết thúc lớp' }).click();
  await expect(
    gv.getByText(
      'Kết thúc lớp Lớp HSK1-H08 Sáng? Học viên sẽ chỉ xem lại được bài học và kết quả, không thể làm bài tập mới. Bạn có thể mở lại lớp sau.',
      { exact: true },
    ),
  ).toBeVisible();
  await shot(gv, 'TC089', '1a');
  await gv.getByRole('alertdialog').getByRole('button', { name: 'Kết thúc lớp' }).click();
  await expect(gv.getByText('Đã kết thúc lớp', { exact: true })).toBeVisible();
  await expect(gv.getByRole('heading', { name: new RegExp(sang.name) })).toContainText(
    'Đã kết thúc',
  );
  await shot(gv, 'TC089', 1);

  // 2. hv1: S02.
  const hv = (await hvPage(browser, ids.hv1)).page;
  await hv.goto(S02(sang.id));
  await expect(
    hv.getByText(
      'Lớp đã kết thúc ngày 31/10/2026. Bạn có thể xem lại bài học và kết quả, nhưng không thể làm bài mới.',
      { exact: true },
    ),
  ).toBeVisible();
  const entry = hv.getByRole('link', { name: /Bài thi của lớp/ });
  await expect(entry).toHaveText(/Bài thi của lớp \(1\)/);
  await shot(hv, 'TC089', 2);

  // 3. "Bài thi của lớp (1)" → S07.
  await entry.click();
  const row = card(hv, NAME);
  await expect(row).toContainText('Lớp đã kết thúc — không thể vào thi.');
  await expect(row.getByRole('button', { name: 'Vào thi' })).toHaveCount(0);
  await shot(hv, 'TC089', 3);

  // 4. S08 by its link: no "Bắt đầu làm bài", no attempt; S07 keeps the line.
  await hv.goto(S08(ex.id));
  await expect(hv.locator('[data-screen="S08"], [data-screen="S07"]').first()).toBeVisible();
  await expect(hv.getByRole('button', { name: 'Bắt đầu làm bài' })).toHaveCount(0);
  await shot(hv, 'TC089', '4a');
  const view = await api<any>(hv, 'GET', `/api/learn/exams/${ex.id}`);
  expect(view.attempt).toBeNull();
  await hv.goto(S07);
  await expect(row).toContainText('Lớp đã kết thúc — không thể vào thi.');
  await shot(hv, 'TC089', 4);

  // 5. GV "Mở lại lớp"; hv1 reloads S07.
  await gv.getByRole('button', { name: 'Mở lại lớp' }).click();
  await gv.getByRole('alertdialog').getByRole('button', { name: 'Mở lại lớp' }).click();
  await expect(gv.getByText('Đã mở lại lớp', { exact: true })).toBeVisible();
  await shot(gv, 'TC089', '5a');
  await hv.reload();
  await expect(row).toContainText('Đang mở · đóng lúc 11:00 31/10/2026');
  await expect(row.getByRole('button', { name: 'Vào thi' })).toBeVisible();
  await shot(hv, 'TC089', 5);
});
