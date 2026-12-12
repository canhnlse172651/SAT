import { expect, test } from '@playwright/test';
import {
  GREETING_TEXT,
  S03,
  S05,
  T04,
  exSet,
  greetingSet,
  gvLan,
  hvByEmail,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  sectionToggle,
  see,
  setDeadline,
  shot,
  step,
  studentId,
  textBlock,
} from './helpers';

test('TC068 [004:AC-10.3] [003:AC-17.4] [003:AC-16.1] [005:AC-21.4] DT nút "Luyện tập" trên S03 — hàng 4: phần Bài tập bị ẩn với lớp → không có nút; lớp khác vẫn có', async ({
  browser,
}) => {
  const gv = await gvLan(browser);
  const g = gv.page;
  const cur = await newCurriculum(g, 'HSK1 Giao tiếp IT-F05');
  const les = await newLesson(g, cur.id);
  const st = await step(g, les.id, 'Chào hỏi', [textBlock(GREETING_TEXT)]);
  const b1 = await exSet(g, les.id, 'Bộ 1 · Chào hỏi', greetingSet(st));
  await publishLesson(g, les.id);
  const [hv1, hv2] = [await studentId(g, 'hv1@sat.dev'), await studentId(g, 'hv2@sat.dev')];
  const sang = await newClass(g, 'Lớp HSK1-F05 Sáng', cur.id, [hv1]);
  const chieu = await newClass(g, 'Lớp HSK1-F05 Chiều', cur.id, [hv2]);
  await setDeadline(g, sang.id, b1, '2026-10-31');
  await setDeadline(g, chieu.id, b1, '2026-10-31');
  const a = await hvByEmail(browser, g, 'hv1@sat.dev');
  const b = await hvByEmail(browser, g, 'hv2@sat.dev');

  // 1. Hide Bài tập for Lớp Sáng.
  await g.goto(T04(sang.id, 'noi-dung'));
  await sectionToggle(g, 'Bài tập').click();
  await g.getByRole('alertdialog').getByRole('button', { name: 'Ẩn với lớp' }).click();
  await see(g, 'Đã ẩn «Bài tập» của «Bài 1 · 你好» với lớp');
  await shot(g, 'TC068', 1);

  // 2. ≥ 5 s later HV1: no "Luyện tập" at all.
  await g.waitForTimeout(5_000);
  await a.page.goto(S03(sang.id, st));
  await see(a.page, GREETING_TEXT);
  await a.page.getByRole('navigation', { name: 'Chuyển bước học' }).scrollIntoViewIfNeeded();
  await expect(a.page.getByText(/Luyện tập/)).toHaveCount(0);
  await shot(a.page, 'TC068', 2);

  // 3. HV2 (Chiều): the button opens S05 with "Bắt đầu làm".
  await b.page.goto(S03(chieu.id, st));
  await b.page.getByRole('link', { name: 'Luyện tập: Bộ 1 · Chào hỏi' }).click();
  await expect(b.page).toHaveURL(new RegExp(`${S05(chieu.id, b1)}$`));
  await expect(b.page.getByRole('button', { name: 'Bắt đầu làm' })).toBeVisible();
  await shot(b.page, 'TC068', 3);
});
