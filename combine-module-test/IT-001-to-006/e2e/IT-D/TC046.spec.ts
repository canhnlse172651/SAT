import { expect, test } from '@playwright/test';
import {
  NOT_MEMBER,
  S01,
  S03,
  T04,
  deckBlock,
  gvLan,
  hvByEmail,
  hvRow,
  markCard,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  see,
  shot,
  step,
  studentId,
} from './helpers';

test('TC046 [003:AC-8.5] [003:AC-8.3] [003:AC-14.5] [004:AC-16.5] [004:AC-13.2] HV bị gỡ khỏi lớp rồi được thêm lại → đánh dấu flashcard "Đã thuộc 3/5" còn nguyên', async ({
  browser,
}) => {
  const gv = await gvLan(browser);
  const g = gv.page;
  const cur = await newCurriculum(g, 'HSK1 Giao tiếp IT-D19');
  const les = await newLesson(g, cur.id);
  const st = await step(g, les.id, 'Chào hỏi', [deckBlock()]);
  await publishLesson(g, les.id);
  const hv1 = await studentId(g, 'hv1@sat.dev');
  const cls = await newClass(g, 'Lớp HSK1-D19 Sáng', cur.id, [hv1]);
  const hv = await hvByEmail(browser, g, 'hv1@sat.dev');
  const h = hv.page;
  for (const c of ['c1', 'c2', 'c3']) await markCard(h, cls.id, st, 'k1', c, 'known');
  await h.goto(S03(cls.id, st));
  await see(h, '5 thẻ · Đã thuộc 3/5');

  // 1. T04 tab Học viên: "Gỡ khỏi lớp" Học viên Một.
  await g.goto(T04(cls.id, 'hoc-vien'));
  await g.getByRole('button', { name: 'Gỡ khỏi lớp: Học viên Một' }).click();
  const dlg = g.getByRole('alertdialog');
  await expect(dlg).toContainText(
    'Gỡ Học viên Một khỏi lớp Lớp HSK1-D19 Sáng? Học viên sẽ không còn thấy lớp này.',
  );
  await dlg.getByRole('button', { name: 'Gỡ khỏi lớp' }).click();
  await expect(g.getByRole('button', { name: 'Gỡ khỏi lớp: Học viên Một' })).toHaveCount(0);
  await expect(g.getByRole('tabpanel').getByText('Học viên Một')).toHaveCount(0);
  await shot(g, 'TC046', 1);

  // 2. S01 has no card of the class.
  await h.goto(S01);
  await expect(h.locator('[data-screen="S01"], .empty').first()).toBeVisible();
  await expect(h.getByText('Lớp HSK1-D19 Sáng')).toHaveCount(0);
  await shot(h, 'TC046', 2);

  // 3. Saved S03 link → refused, back to S01.
  await h.goto(S03(cls.id, st));
  await expect(h.getByText(NOT_MEMBER, { exact: true }).first()).toBeVisible();
  await expect(h).toHaveURL(/\/hv$/);
  await expect(h.getByText('Thẻ chào hỏi')).toHaveCount(0);
  await shot(h, 'TC046', 3);

  // 4. GV "Thêm học viên" → Học viên Một → "Thêm (1)".
  await g.getByRole('button', { name: 'Thêm học viên' }).first().click();
  const pick = g.getByRole('dialog', { name: 'Thêm học viên' });
  await pick
    .getByRole('checkbox', { name: /Học viên Một/ })
    .first()
    .check();
  await pick.getByRole('button', { name: 'Thêm (1)' }).click();
  await see(g, 'Đã thêm 1 học viên vào lớp');
  await expect(g.getByRole('button', { name: 'Gỡ khỏi lớp: Học viên Một' })).toBeVisible();
  await shot(g, 'TC046', 4);

  // 5. HV reloads S01 → class → S11 → "Chào hỏi": "Đã thuộc 3/5".
  await h.goto(S01);
  await h.getByRole('link', { name: /Lớp HSK1-D19 Sáng/ }).click();
  await hvRow(h, 'Bài 1 · 你好').click();
  await h.getByRole('tab', { name: /^Bài học/ }).click();
  await hvRow(h, 'Chào hỏi').click();
  await see(h, '5 thẻ · Đã thuộc 3/5');
  await shot(h, 'TC046', 5);

  // 6. "Học flashcard": card 1 你好 "Đã thuộc".
  await h.getByRole('button', { name: 'Học flashcard' }).click();
  await expect(h.getByText('Thẻ 1/5')).toBeVisible();
  await expect(h.locator('.fc-front')).toHaveText('你好');
  await expect(h.locator('.fc-head').getByText('Đã thuộc', { exact: true })).toBeVisible();
  await shot(h, 'TC046', 6);
});
