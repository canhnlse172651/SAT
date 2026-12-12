import { expect, test } from '@playwright/test';
import {
  GREETING_TEXT,
  S11,
  exSet,
  greetingSet,
  gvLan,
  hvByEmail,
  hvRow,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  shot,
  step,
  studentId,
  textBlock,
} from './helpers';

test('TC065 [004:AC-10.3] [005:AC-23.7] [003:AC-19.9] DT nút "Luyện tập" trên S03 — hàng 1: bộ liên kết chưa có hạn trong lớp → nút bị vô hiệu kèm "Chưa mở"', async ({
  browser,
}) => {
  const gv = await gvLan(browser);
  const g = gv.page;
  const cur = await newCurriculum(g, 'HSK1 Giao tiếp IT-F02');
  const les = await newLesson(g, cur.id);
  const st = await step(g, les.id, 'Chào hỏi', [textBlock(GREETING_TEXT)]);
  await exSet(g, les.id, 'Bộ 1 · Chào hỏi', greetingSet(st));
  await publishLesson(g, les.id);
  const hv1 = await studentId(g, 'hv1@sat.dev');
  const cls = await newClass(g, 'Lớp HSK1-F02 Sáng', cur.id, [hv1]);
  const hv = await hvByEmail(browser, g, 'hv1@sat.dev');
  const h = hv.page;

  // 1. S11 → "Chào hỏi" → end of the step.
  await h.goto(S11(cls.id, les.id, 'bai-hoc'));
  await hvRow(h, 'Chào hỏi').click();
  const btn = h.getByRole('button', { name: 'Luyện tập: Bộ 1 · Chào hỏi' });
  await btn.scrollIntoViewIfNeeded();
  await expect(btn).toBeDisabled();
  const rowP = h.locator('.sv-practice__row').filter({ has: btn });
  await expect(rowP.getByText('Chưa mở', { exact: true })).toBeVisible();
  await shot(h, 'TC065', 1);

  // 2. Tap it: nothing opens.
  const url = h.url();
  await btn.click({ force: true });
  await expect(h).toHaveURL(url);
  await expect(h.locator('[data-screen="S03"]')).toBeVisible();
  await shot(h, 'TC065', 2);

  // 3. S11 tab Bài tập.
  await h.goto(S11(cls.id, les.id, 'bai-tap'));
  const row = h.getByRole('group', { name: 'Bộ 1 · Chào hỏi — Chưa mở' });
  await expect(row).toHaveAttribute('aria-disabled', 'true');
  await expect(row).toContainText('Chưa mở');
  await expect(row).toContainText('Giáo viên chưa đặt hạn nộp');
  await shot(h, 'TC065', 3);
});
