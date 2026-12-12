import { expect, test } from '@playwright/test';
import {
  GREETING_TEXT,
  S06,
  S11,
  T07,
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
  setDeadline,
  shot,
  step,
  studentId,
  textBlock,
} from './helpers';

test('TC069 [004:AC-8.1] [005:AC-1.4] [005:AC-1.5] [003:AC-19.3] Xóa bước học đang được liên kết → bộ về "Không liên kết", bộ và bài nộp còn nguyên; S05 không còn "Luyện tập cho: …"', async ({
  browser,
}) => {
  const gv = await gvLan(browser);
  const g = gv.page;
  const cur = await newCurriculum(g, 'HSK1 Giao tiếp IT-F06');
  const les = await newLesson(g, cur.id);
  const st1 = await step(g, les.id, 'Chào hỏi', [textBlock(GREETING_TEXT)]);
  const st2 = await step(g, les.id, 'Giới thiệu bản thân', [textBlock('我叫 Minh。')]);
  const b1 = await exSet(g, les.id, 'Bộ 1 · Chào hỏi', greetingSet(st2));
  await publishLesson(g, les.id);
  const [hv1, hv2] = [await studentId(g, 'hv1@sat.dev'), await studentId(g, 'hv2@sat.dev')];
  const cls = await newClass(g, 'Lớp HSK1-F06 Sáng', cur.id, [hv1, hv2]);
  await setDeadline(g, cls.id, b1, '2026-10-31');
  const a = await hvByEmail(browser, g, 'hv1@sat.dev');
  const b = await hvByEmail(browser, g, 'hv2@sat.dev');
  await doSet(a.page, cls.id, b1, ['Xin chào', '谢谢']);

  // 1. T07 tab Bài học, "Xóa" on "Giới thiệu bản thân".
  await g.goto(T07(cur.id, les.id));
  await g.locator(`[data-item="${st2}"]`).getByRole('button', { name: 'Xóa', exact: true }).click();
  const dlg = g.getByRole('alertdialog');
  await expect(dlg.getByText('Xóa “Giới thiệu bản thân”?', { exact: true })).toBeVisible();
  await expect(dlg).toContainText('Thao tác có hiệu lực ngay và không hoàn tác được.');
  await expect(dlg).toContainText('Bước đang hiển thị với học viên của 1 lớp.');
  await expect(dlg.getByRole('button', { name: 'Xóa', exact: true })).toBeVisible();
  await shot(g, 'TC069', 1);

  // 2. Confirm.
  await dlg.getByRole('button', { name: 'Xóa', exact: true }).click();
  await expect(g.locator(`[data-item="${st2}"]`)).toHaveCount(0);
  const steps = g.getByRole('tabpanel').locator('[data-item]');
  await expect(steps).toHaveCount(1);
  await expect(g.locator(`[data-item="${st1}"] .cur-item__ord`)).toHaveText('1');
  await shot(g, 'TC069', 2);

  // 3. Tab Bài tập: Bộ 1 is "Không liên kết", still published with 2 questions.
  await g.getByRole('tab', { name: /^Bài tập/ }).click();
  const set1 = g.locator(`[data-item="${b1}"]`);
  const pick = set1.getByLabel('Bước học liên kết');
  await pick.scrollIntoViewIfNeeded();
  await expect(pick).toHaveValue('');
  await expect(pick.locator('option:checked')).toHaveText('Không liên kết');
  await expect(set1.getByText('Đã xuất bản', { exact: true }).first()).toBeVisible();
  await expect(set1.getByText(/^2 câu · Tổng điểm/)).toBeVisible();
  await shot(g, 'TC069', 3);

  // 4. HV2: S05 of Bộ 1 without "Luyện tập cho: …".
  await b.page.goto(S11(cls.id, les.id, 'bai-tap'));
  await hvRow(b.page, 'Bộ 1 · Chào hỏi').click();
  const s05 = b.page.locator('[data-screen="S05"]');
  await expect(s05.getByRole('button', { name: 'Bắt đầu làm' })).toBeVisible();
  await expect(s05.getByText(/Luyện tập cho:/)).toHaveCount(0);
  await expect(s05.getByText('Hạn nộp 31/10', { exact: true })).toBeVisible();
  await shot(b.page, 'TC069', 4);

  // 5. HV1: S11 "Đã hoàn thành · 10/10" → S06 10/10.
  await a.page.goto(S11(cls.id, les.id, 'bai-tap'));
  const r1 = hvRow(a.page, 'Bộ 1 · Chào hỏi');
  await expect(r1).toContainText(/Đã hoàn thành · 10\s*\/\s*10/);
  await r1.click();
  await expect(a.page).toHaveURL(new RegExp(`${S06(cls.id, b1)}$`));
  await expect(a.page.locator('.ex-review__score')).toContainText(score(10, 10));
  await shot(a.page, 'TC069', 5);
});
