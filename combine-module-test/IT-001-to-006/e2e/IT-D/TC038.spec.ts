import { expect, test } from '@playwright/test';
import {
  A05,
  GREETING_TEXT,
  S02,
  S03,
  S05,
  S06,
  S11,
  T04,
  countingSet,
  doSet,
  exSet,
  greetingSet,
  gvLan,
  hvByEmail,
  hvRow,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  score,
  sectionToggle,
  see,
  setDeadline,
  shot,
  step,
  studentId,
  textBlock,
} from './helpers';

test('TC038 [003:AC-16.1] [003:AC-17.4] [003:AC-13.4] [004:AC-10.3] [005:AC-21.3] [005:AC-21.4] [005:AC-21.5] [005:AC-21.7] Ẩn "Bài tập" với lớp → nút "Luyện tập" trên S03 biến mất, S05/S06 trực tiếp → A05; hiện lại → bài nộp và điểm còn nguyên', async ({
  browser,
}) => {
  const gv = await gvLan(browser);
  const g = gv.page;
  const cur = await newCurriculum(g, 'HSK1 Giao tiếp IT-D11');
  const les = await newLesson(g, cur.id);
  const st = await step(g, les.id, 'Chào hỏi', [textBlock(GREETING_TEXT)]);
  const b1 = await exSet(g, les.id, 'Bộ 1 · Chào hỏi', greetingSet(st));
  const b2 = await exSet(g, les.id, 'Bộ 2 · Số đếm', countingSet());
  await publishLesson(g, les.id);
  const hv1 = await studentId(g, 'hv1@sat.dev');
  const cls = await newClass(g, 'Lớp HSK1-D11 Sáng', cur.id, [hv1]);
  await setDeadline(g, cls.id, b1, '2026-10-31');
  await setDeadline(g, cls.id, b2, '2026-10-31');
  const hv = await hvByEmail(browser, g, 'hv1@sat.dev');
  await doSet(hv.page, cls.id, b1, ['Xin chào', '谢谢']);
  await hv.page.goto(S11(cls.id, les.id, 'bai-tap'));
  await expect(hvRow(hv.page, 'Bộ 1 · Chào hỏi')).toContainText(score(10, 10));

  // 1. Hide Bài tập.
  await g.goto(T04(cls.id, 'noi-dung'));
  await sectionToggle(g, 'Bài tập').click();
  await g.getByRole('alertdialog').getByRole('button', { name: 'Ẩn với lớp' }).click();
  await see(g, 'Đã ẩn «Bài tập» của «Bài 1 · 你好» với lớp');
  await expect(
    g
      .getByRole('button', { name: 'Hiện với lớp: Bài tập của Bài 1 · 你好' })
      .locator('xpath=ancestor::td[1]')
      .getByText('Đang ẩn', { exact: true }),
  ).toBeVisible();
  await shot(g, 'TC038', 1);

  // 2. ≥ 5 s later: S02 and S11.
  await g.waitForTimeout(5_000);
  await hv.page.goto(S02(cls.id));
  const row = hvRow(hv.page, 'Bài 1 · 你好');
  await expect(row.locator('.chip', { hasText: /^Bài học$/ })).toBeVisible();
  await expect(row.locator('.chip', { hasText: /^Bài tập$/ })).toHaveCount(0);
  await expect(row.getByText('Chưa có bài tập', { exact: true })).toBeVisible();
  await row.click();
  await expect(hv.page.locator('[data-screen="S11"]')).toBeVisible();
  await expect(hv.page.getByRole('tab', { name: /^Bài tập/ })).toHaveCount(0);
  await expect(hv.page.getByText('Bộ 1 · Chào hỏi')).toHaveCount(0);
  await expect(hv.page.getByText('Bộ 2 · Số đếm')).toHaveCount(0);
  await expect(hv.page.getByText(score(10, 10))).toHaveCount(0);
  await shot(hv.page, 'TC038', 2);

  // 3. S03 "Chào hỏi": no "Luyện tập" button.
  await hv.page.getByRole('tab', { name: /^Bài học/ }).click();
  await hvRow(hv.page, 'Chào hỏi').click();
  await expect(hv.page).toHaveURL(new RegExp(`${S03(cls.id, st)}$`));
  await see(hv.page, GREETING_TEXT);
  await expect(hv.page.getByText('Luyện tập: Bộ 1 · Chào hỏi')).toHaveCount(0);
  await shot(hv.page, 'TC038', 3);

  // 4. Direct S05 of Bộ 2 → A05.
  await hv.page.goto(S05(cls.id, b2));
  await see(hv.page, A05);
  await expect(hv.page.getByText('Bộ 2 · Số đếm')).toHaveCount(0);
  await expect(hv.page.getByText('Chọn chữ Hán của số 1')).toHaveCount(0);
  await shot(hv.page, 'TC038', 4);

  // 5. Direct S06 of Bộ 1 → A05.
  await hv.page.goto(S06(cls.id, b1));
  await see(hv.page, A05);
  await expect(hv.page.getByText(score(10, 10))).toHaveCount(0);
  await expect(hv.page.getByText('你好 nghĩa là gì?')).toHaveCount(0);
  await shot(hv.page, 'TC038', 5);

  // 6. Show Bài tập again.
  await sectionToggle(g, 'Bài tập').click();
  await g.getByRole('alertdialog').getByRole('button', { name: 'Hiện với lớp' }).click();
  await see(g, 'Đã hiện «Bài tập» của «Bài 1 · 你好» với lớp');

  // 7. S11 tab Bài tập; Bộ 1 → S06 with 10/10.
  await hv.page.goto(S11(cls.id, les.id));
  await hv.page.getByRole('tab', { name: /^Bài tập/ }).click();
  const r1 = hvRow(hv.page, 'Bộ 1 · Chào hỏi');
  await expect(r1).toContainText(/Đã hoàn thành · 10\s*\/\s*10/);
  await expect(
    hvRow(hv.page, 'Bộ 2 · Số đếm').getByText('Chưa làm', { exact: true }),
  ).toBeVisible();
  await shot(hv.page, 'TC038', 6);
  await r1.click();
  await expect(hv.page).toHaveURL(new RegExp(`${S06(cls.id, b1)}$`));
  await expect(hv.page).toHaveTitle(/Xem lại bài làm/);
  await expect(hv.page.locator('.ex-review__score')).toContainText(score(10, 10));
  await expect(hv.page.getByText('Từng câu · đáp án và giải thích')).toBeVisible();
  await expect(hv.page.locator('.ex-review__rows > *')).toHaveCount(2);
  await shot(hv.page, 'TC038', 7);
});
