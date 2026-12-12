import { expect, test } from '@playwright/test';
import {
  S01,
  S11,
  deckBlock,
  gvLan,
  hvByEmail,
  hvRow,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  see,
  shot,
  step,
  studentId,
} from './helpers';

test('TC045 [004:AC-16.5] [004:AC-17.2] [004:AC-17.4] [003:AC-13.6] [003:AC-19.8] HV học cùng giáo trình ở 2 lớp: đánh dấu flashcard ở lớp A hiện nguyên ở lớp B ("Đã thuộc 3/5", "Chỉ học thẻ chưa thuộc")', async ({
  browser,
}) => {
  const gv = await gvLan(browser);
  const g = gv.page;
  const cur = await newCurriculum(g, 'HSK1 Giao tiếp IT-D18');
  const les = await newLesson(g, cur.id);
  await step(g, les.id, 'Chào hỏi', [deckBlock()]);
  await publishLesson(g, les.id);
  const hv1 = await studentId(g, 'hv1@sat.dev');
  const sang = await newClass(g, 'Lớp HSK1-D18 Sáng', cur.id, [hv1]);
  await newClass(g, 'Lớp HSK1-D18 Chiều', cur.id, [hv1]);
  const hv = await hvByEmail(browser, g, 'hv1@sat.dev');
  const h = hv.page;
  const head = h.locator('.fc-head');

  // 1. Lớp Sáng: S11 → "Chào hỏi" → "Học flashcard".
  await h.goto(S11(sang.id, les.id, 'bai-hoc'));
  await hvRow(h, 'Chào hỏi').click();
  await h.getByRole('button', { name: 'Học flashcard' }).click();
  await expect(h.getByText('Thẻ 1/5')).toBeVisible();
  await expect(h.locator('.fc-front')).toHaveText('你好');
  await expect(head.getByText('Chưa đánh dấu', { exact: true })).toBeVisible();
  await shot(h, 'TC045', 1);

  // 2. Đã thuộc ×3, Chưa thuộc ×2.
  const ans = h.locator('.fc-answer');
  for (const [k, m] of [
    [1, 'Đã thuộc'],
    [2, 'Đã thuộc'],
    [3, 'Đã thuộc'],
    [4, 'Chưa thuộc'],
    [5, 'Chưa thuộc'],
  ] as const) {
    await expect(h.getByText(`Thẻ ${k}/5`)).toBeVisible();
    await ans.getByRole('button', { name: m }).click();
  }
  const end = h.locator('.fc-end');
  await expect(end).toContainText(/Đã thuộc\s*3\s*·\s*Chưa thuộc\s*2\s*·\s*Chưa đánh dấu\s*0/);
  await expect(end.getByRole('button', { name: 'Học thẻ chưa thuộc (2)' })).toBeVisible();
  await expect(end.getByRole('button', { name: 'Học lại tất cả' })).toBeVisible();
  await expect(end.getByRole('button', { name: 'Quay lại bước học' })).toBeVisible();
  await shot(h, 'TC045', 2);

  // 3. "Quay lại bước học".
  await end.getByRole('button', { name: 'Quay lại bước học' }).click();
  await see(h, '5 thẻ · Đã thuộc 3/5');
  await shot(h, 'TC045', 3);

  // 4. S01 → Lớp Chiều → S11 → "Chào hỏi".
  await h.goto(S01);
  await h.getByRole('link', { name: /Lớp HSK1-D18 Chiều/ }).click();
  await hvRow(h, 'Bài 1 · 你好').click();
  await h.getByRole('tab', { name: /^Bài học/ }).click();
  await hvRow(h, 'Chào hỏi').click();
  await see(h, '5 thẻ · Đã thuộc 3/5');
  await shot(h, 'TC045', 4);

  // 5. "Học flashcard", "Chỉ học thẻ chưa thuộc".
  await h.getByRole('button', { name: 'Học flashcard' }).click();
  await h.getByRole('switch', { name: 'Chỉ học thẻ chưa thuộc' }).click();
  await expect(h.getByText('Thẻ 1/2')).toBeVisible();
  await expect(h.locator('.fc-front')).toHaveText('老师');
  await expect(head.getByText('Chưa thuộc', { exact: true })).toBeVisible();
  await shot(h, 'TC045', 5);
});
