import { expect, test, type Locator, type Page } from '@playwright/test';
import {
  T04,
  T06,
  T07,
  deckBlock,
  exSet,
  greetingSet,
  gvLan,
  hvByEmail,
  markCard,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  shot,
  step,
  studentId,
} from './helpers';

/** No flashcard mark of the HV is on the screen. */
async function noMarks(scope: Page | Locator) {
  for (const t of [/Đã thuộc/, /Chưa thuộc/, /3\/5/])
    await expect((scope as Page).getByText(t)).toHaveCount(0);
}

test('TC047 [004:AC-16.7] [003:AC-8.1] [001:AC-11.1] GV không thấy đánh dấu flashcard của HV ở T04 (mọi tab), T11, T15, T07 và T21', async ({
  browser,
}) => {
  const gv = await gvLan(browser);
  const g = gv.page;
  const cur = await newCurriculum(g, 'HSK1 Giao tiếp IT-D20');
  const les = await newLesson(g, cur.id);
  const st = await step(g, les.id, 'Chào hỏi', [deckBlock()]);
  await exSet(g, les.id, 'Bộ 1 · Chào hỏi', greetingSet());
  await publishLesson(g, les.id);
  const hv1 = await studentId(g, 'hv1@sat.dev');
  const cls = await newClass(g, 'Lớp HSK1-D20 Sáng', cur.id, [hv1]);
  const hv = await hvByEmail(browser, g, 'hv1@sat.dev');
  for (const c of ['c1', 'c2', 'c3']) await markCard(hv.page, cls.id, st, 'k1', c, 'known');
  for (const c of ['c4', 'c5']) await markCard(hv.page, cls.id, st, 'k1', c, 'unknown');

  // 1. T04, every tab.
  await g.goto(T04(cls.id));
  for (const tab of ['Tổng quan', 'Học viên', 'Nội dung', 'Tiến độ', 'Xếp hạng']) {
    await g.getByRole('tab', { name: new RegExp(`^${tab}`) }).click();
    await expect(g.getByRole('tabpanel')).toBeVisible();
    await g.waitForLoadState('networkidle');
    await noMarks(g.locator('main, body').first());
    await shot(g, 'TC047', `1-${tab}`);
  }

  // 2. T11 "Danh sách học viên", search "Học viên Một".
  await g.goto('/gv/hoc-vien');
  const search = g
    .getByRole('textbox', { name: 'Tìm học viên' })
    .or(g.getByRole('searchbox', { name: 'Tìm học viên' }))
    .first();
  await search.fill('Học viên Một');
  const row = g.getByRole('row', { name: /Học viên Một/ });
  await expect(row).toBeVisible();
  await expect(row).toContainText('hv1@sat.dev');
  await noMarks(g);
  await shot(g, 'TC047', 2);

  // 3. T15 "Chi tiết học viên".
  await g.goto(`/gv/hoc-vien/${hv1}`);
  await g.waitForLoadState('networkidle');
  await shot(g, 'TC047', 3);
  // T15 must be the student's detail screen (not a placeholder) showing no flashcard data.
  await expect.soft(g.getByText(/Đang xây dựng · T15/), 'T15 is built').toHaveCount(0);
  await expect.soft(g.getByText('Học viên Một').first(), 'T15 shows Học viên Một').toBeVisible();
  await noMarks(g);

  // 4. T07 tab Bài học, deck "Thẻ chào hỏi" (T08).
  await g.goto(T07(cur.id, les.id));
  const item = g.locator(`[data-item="${st}"]`);
  await expect(item).toBeVisible();
  await noMarks(g);
  await item.getByRole('button', { name: 'Soạn bộ thẻ' }).first().click();
  const deck = g.getByRole('dialog');
  await expect(deck).toBeVisible();
  await expect(deck.getByText('你好').first())
    .toBeVisible()
    .catch(async () => {
      await expect(deck.locator('input, textarea').first()).toBeVisible();
    });
  await noMarks(deck);
  await shot(g, 'TC047', 4);
  await g.keyboard.press('Escape');

  // 5. T06 → "Xem như học viên" → the deck block.
  await g.goto(T06(cur.id));
  await g
    .getByRole('button', { name: 'Xem như học viên: Bài 1 · 你好' })
    .or(g.getByRole('link', { name: 'Xem như học viên: Bài 1 · 你好' }))
    .click();
  const frame = g.locator('[data-screen="T21"]');
  await expect(frame.getByText('Thẻ chào hỏi').first()).toBeVisible();
  await expect(frame.getByText(/3\/5/)).toHaveCount(0);
  await expect(frame.getByText(/Đã thuộc [1-9]/)).toHaveCount(0);
  await expect(frame.getByText(/Chưa thuộc/)).toHaveCount(0);
  await shot(g, 'TC047', 5);
});
