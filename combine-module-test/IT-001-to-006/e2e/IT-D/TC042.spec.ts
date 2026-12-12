import { expect, test } from '@playwright/test';
import {
  S02,
  S05,
  S06,
  T04,
  countingSet,
  deckBlock,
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
  see,
  setDeadline,
  shot,
  step,
  studentId,
} from './helpers';

test('TC042 [003:AC-10.1] [003:AC-14.4] [004:AC-16.5] [005:AC-21.8] [005:AC-14.1] Lớp "Đã kết thúc": HV vẫn xem bước học, học & đánh dấu flashcard, xem lại bài đã nộp; bộ chưa làm không bắt đầu được', async ({
  browser,
}) => {
  const gv = await gvLan(browser);
  const g = gv.page;
  const cur = await newCurriculum(g, 'HSK1 Giao tiếp IT-D15');
  const les = await newLesson(g, cur.id);
  await step(g, les.id, 'Chào hỏi', [deckBlock()]);
  const b1 = await exSet(g, les.id, 'Bộ 1 · Chào hỏi', greetingSet());
  const b2 = await exSet(g, les.id, 'Bộ 2 · Số đếm', countingSet());
  await publishLesson(g, les.id);
  const hv1 = await studentId(g, 'hv1@sat.dev');
  const cls = await newClass(g, 'Lớp HSK1-D15 Sáng', cur.id, [hv1]);
  await setDeadline(g, cls.id, b1, '2026-10-31');
  await setDeadline(g, cls.id, b2, '2026-10-31');
  const hv = await hvByEmail(browser, g, 'hv1@sat.dev');
  const h = hv.page;
  await doSet(h, cls.id, b1, ['Xin chào', '谢谢']);

  // 1. GV "Kết thúc lớp".
  await g.goto(T04(cls.id));
  await g.getByRole('button', { name: 'Kết thúc lớp' }).first().click();
  const dlg = g.getByRole('alertdialog');
  await expect(dlg).toContainText(
    'Kết thúc lớp Lớp HSK1-D15 Sáng? Học viên sẽ chỉ xem lại được bài học và kết quả, không thể làm bài tập mới. Bạn có thể mở lại lớp sau.',
  );
  await dlg.getByRole('button', { name: 'Kết thúc lớp' }).click();
  await expect(g.getByText('Đã kết thúc', { exact: true }).first()).toBeVisible();
  await shot(g, 'TC042', 1);

  // 2. S02: banner + the Bài still listed.
  await h.goto(S02(cls.id));
  await see(
    h,
    'Lớp đã kết thúc ngày 30/10/2026. Bạn có thể xem lại bài học và kết quả, nhưng không thể làm bài mới.',
  );
  await expect(hvRow(h, 'Bài 1 · 你好')).toBeVisible();
  await shot(h, 'TC042', 2);

  // 3. S11 → Bài học → "Chào hỏi" → "Học flashcard" → "Đã thuộc" on card 1.
  await hvRow(h, 'Bài 1 · 你好').click();
  await h.getByRole('tab', { name: /^Bài học/ }).click();
  await hvRow(h, 'Chào hỏi').click();
  await expect(h.getByRole('heading', { level: 1, name: 'Chào hỏi' })).toBeVisible();
  await h.getByRole('button', { name: 'Học flashcard' }).click();
  await expect(h.getByText('Thẻ 1/5')).toBeVisible();
  await h.locator('.fc-answer').getByRole('button', { name: 'Đã thuộc' }).click();
  await expect(h.getByText('Thẻ 2/5')).toBeVisible();
  await shot(h, 'TC042', 3);

  // 4. Back to S03: "Đã thuộc 1/5".
  await h.goBack();
  await see(h, '5 thẻ · Đã thuộc 1/5');
  await shot(h, 'TC042', 4);

  // 5. S11 tab Bài tập → Bộ 1 → S06 10/10.
  await h.locator('.sv-back').click();
  await h.getByRole('tab', { name: /^Bài tập/ }).click();
  await hvRow(h, 'Bộ 1 · Chào hỏi').click();
  await expect(h).toHaveURL(new RegExp(`${S06(cls.id, b1)}$`));
  await expect(h.locator('.ex-review__score')).toContainText(score(10, 10));
  await expect(h.locator('.ex-review__rows > *')).toHaveCount(2);
  await shot(h, 'TC042', 5);

  // 6. Back to S11, "Bộ 2 · Số đếm".
  await h.getByRole('link', { name: 'Về trang bài' }).click();
  await hvRow(h, 'Bộ 2 · Số đếm').click();
  await expect(h).toHaveURL(new RegExp(`${S05(cls.id, b2)}$`));
  await see(h, 'Lớp đã kết thúc — không thể làm bài mới');
  await expect(h.getByRole('button', { name: 'Bắt đầu làm' })).toHaveCount(0);
  await expect(h.getByText('Chọn chữ Hán của số 1')).toHaveCount(0);
  await shot(h, 'TC042', 6);
});
