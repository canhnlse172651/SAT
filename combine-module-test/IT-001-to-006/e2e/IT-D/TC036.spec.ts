import { expect, test } from '@playwright/test';
import {
  S03,
  S11,
  T04,
  deckBlock,
  exSet,
  greetingSet,
  gvLan,
  hvByEmail,
  hvRow,
  markCard,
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

test('TC036 [004:AC-13.5] [004:AC-13.7] [003:AC-16.2] [003:AC-18.3] [003:AC-17.6] HV đang ở S03 khi GV ẩn "Bài học" → "Tiếp" hiện "Bước học này hiện không còn khả dụng." và về S11; hiện lại → đánh dấu thẻ còn nguyên', async ({
  browser,
}) => {
  const gv = await gvLan(browser);
  const g = gv.page;
  const cur = await newCurriculum(g, 'HSK1 Giao tiếp IT-D09');
  const les = await newLesson(g, cur.id);
  const st1 = await step(g, les.id, 'Chào hỏi', [deckBlock()]);
  await step(g, les.id, 'Giới thiệu bản thân', [textBlock('我叫 Minh。')]);
  const b1 = await exSet(g, les.id, 'Bộ 1 · Chào hỏi', greetingSet());
  await publishLesson(g, les.id);
  const hv1 = await studentId(g, 'hv1@sat.dev');
  const cls = await newClass(g, 'Lớp HSK1-D09 Sáng', cur.id, [hv1]);
  await setDeadline(g, cls.id, b1, '2026-10-31');
  const hv = await hvByEmail(browser, g, 'hv1@sat.dev');
  for (const c of ['c1', 'c2', 'c3']) await markCard(hv.page, cls.id, st1, 'k1', c, 'known');
  for (const c of ['c4', 'c5']) await markCard(hv.page, cls.id, st1, 'k1', c, 'unknown');
  await hv.page.goto(S03(cls.id, st1));
  await see(hv.page, '5 thẻ · Đã thuộc 3/5');

  // 1. GV hides Bài học for the class.
  await g.goto(T04(cls.id, 'noi-dung'));
  await sectionToggle(g, 'Bài học').click();
  await g.getByRole('alertdialog').getByRole('button', { name: 'Ẩn với lớp' }).click();
  await see(g, 'Đã ẩn «Bài học» của «Bài 1 · 你好» với lớp');
  await shot(g, 'TC036', 1);

  // 2. ≥ 5 s later the HV (no reload) presses "Tiếp".
  await g.waitForTimeout(5_000);
  await hv.page
    .getByRole('navigation', { name: 'Chuyển bước học' })
    .getByRole('button', { name: /Tiếp/ })
    .click();
  await see(hv.page, 'Bước học này hiện không còn khả dụng.');
  await expect(hv.page).toHaveURL(new RegExp(`${S11(cls.id, les.id)}(\\?.*)?$`));
  await expect(hv.page.locator('[data-screen="S11"]')).toBeVisible();
  await expect(hv.page.getByRole('tab', { name: /^Bài học/ })).toHaveCount(0);
  await expect(hv.page.getByText('Giới thiệu bản thân')).toHaveCount(0);
  await shot(hv.page, 'TC036', 2);

  // 3. GV shows Bài học again.
  await sectionToggle(g, 'Bài học').click();
  const dlg = g.getByRole('alertdialog');
  await expect(dlg).toContainText(
    'Hiện lại «Bài học» của «Bài 1 · 你好» với lớp Lớp HSK1-D09 Sáng? Học viên sẽ thấy lại phần này cùng toàn bộ kết quả đã làm trước đây.',
  );
  await shot(g, 'TC036', 3);
  await dlg.getByRole('button', { name: 'Hiện với lớp' }).click();
  await see(g, 'Đã hiện «Bài học» của «Bài 1 · 你好» với lớp');

  // 4. HV reloads S11, tab Bài học, "Chào hỏi".
  await hv.page.reload();
  await hv.page.getByRole('tab', { name: /^Bài học/ }).click();
  await hvRow(hv.page, 'Chào hỏi').click();
  await expect(hv.page.getByRole('heading', { level: 1, name: 'Chào hỏi' })).toBeVisible();
  await expect(hv.page.locator('.sv-deck')).toContainText('Thẻ chào hỏi');
  await see(hv.page, '5 thẻ · Đã thuộc 3/5');
  await shot(hv.page, 'TC036', 4);

  // 5. "Học flashcard".
  await hv.page.getByRole('button', { name: 'Học flashcard' }).click();
  await expect(hv.page.getByText('Thẻ 1/5')).toBeVisible();
  await expect(hv.page.locator('.fc-front')).toHaveText('你好');
  await expect(hv.page.locator('.fc-head').getByText('Đã thuộc', { exact: true })).toBeVisible();
  await shot(hv.page, 'TC036', 5);
});
