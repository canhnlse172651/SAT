import { expect, test } from '@playwright/test';
import {
  A05,
  GREETING_TEXT,
  S06,
  S11,
  T04,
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
  see,
  setDeadline,
  shot,
  step,
  studentId,
  textBlock,
} from './helpers';

test('TC041 [005:AC-22.3] [005:AC-22.4] [005:AC-22.6] [002:AC-18.2] [003:AC-21.1] [003:AC-23.1] Lưu trữ bộ đã có hạn ở 2 lớp → biến mất với HV ở cả hai lớp, S06 → A05; khôi phục → hạn nộp cũ và điểm còn nguyên', async ({
  browser,
}) => {
  const gv = await gvLan(browser);
  const g = gv.page;
  const cur = await newCurriculum(g, 'HSK1 Giao tiếp IT-D14');
  const les = await newLesson(g, cur.id);
  await step(g, les.id, 'Chào hỏi', [textBlock(GREETING_TEXT)]);
  const b1 = await exSet(g, les.id, 'Bộ 1 · Chào hỏi', greetingSet());
  await publishLesson(g, les.id);
  const [hv1, hv2] = [await studentId(g, 'hv1@sat.dev'), await studentId(g, 'hv2@sat.dev')];
  const sang = await newClass(g, 'Lớp HSK1-D14 Sáng', cur.id, [hv1]);
  const chieu = await newClass(g, 'Lớp HSK1-D14 Chiều', cur.id, [hv2]);
  await setDeadline(g, sang.id, b1, '2026-10-31');
  await setDeadline(g, chieu.id, b1, '2026-11-02');
  const a = await hvByEmail(browser, g, 'hv1@sat.dev');
  const b = await hvByEmail(browser, g, 'hv2@sat.dev');
  await doSet(a.page, sang.id, b1, ['Xin chào', '谢谢']);

  // 1. T07 tab Bài tập, "Lưu trữ" on Bộ 1.
  await g.goto(T07(cur.id, les.id));
  await g.getByRole('tab', { name: /^Bài tập/ }).click();
  const item = g.locator(`[data-item="${b1}"]`);
  await item.getByRole('button', { name: 'Lưu trữ' }).click();
  await expect(g.getByRole('alertdialog')).toHaveCount(0);
  await see(g, 'Đã lưu trữ · Đã lưu');
  await expect(item).toHaveCount(0);
  const sw = g
    .getByRole('toolbar', { name: 'Phần Bài tập' })
    .getByRole('switch', { name: 'Hiện mục lưu trữ (1)' });
  await expect(sw).toBeVisible();
  await shot(g, 'TC041', 1);

  // 2. HV1: S11 has no Bài tập; S06 link → A05.
  await a.page.goto(S11(sang.id, les.id));
  await expect(a.page.locator('[data-screen="S11"]')).toBeVisible();
  await expect(a.page.getByRole('tab', { name: /^Bài tập/ })).toHaveCount(0);
  await expect(a.page.getByText('Bộ 1 · Chào hỏi')).toHaveCount(0);
  await expect(a.page.getByText(score(10, 10))).toHaveCount(0);
  await see(a.page, 'Chưa có bài tập');
  await a.page.goto(S06(sang.id, b1));
  await see(a.page, A05);
  await shot(a.page, 'TC041', 2);

  // 3. HV2 (Chiều).
  await b.page.goto(S11(chieu.id, les.id));
  await expect(b.page.locator('[data-screen="S11"]')).toBeVisible();
  await expect(b.page.getByText('Bộ 1 · Chào hỏi')).toHaveCount(0);
  await shot(b.page, 'TC041', 3);

  // 4. Restore.
  await sw.click();
  await item.getByRole('button', { name: 'Khôi phục' }).click();
  await see(g, 'Đã khôi phục · Đã lưu');
  await expect(item.locator('.cur-item__ord')).toHaveText('1');
  await expect(item.getByText('Đã xuất bản', { exact: true }).first()).toBeVisible();
  await shot(g, 'TC041', 4);

  // 5. HV1 sees 10/10; HV2 sees "Chưa làm" with "Hạn nộp 02/11".
  await a.page.goto(S11(sang.id, les.id, 'bai-tap'));
  await expect(hvRow(a.page, 'Bộ 1 · Chào hỏi')).toContainText(/Đã hoàn thành · 10\s*\/\s*10/);
  await shot(a.page, 'TC041', 5);
  await b.page.goto(S11(chieu.id, les.id, 'bai-tap'));
  const rb = hvRow(b.page, 'Bộ 1 · Chào hỏi');
  await expect(rb.getByText('Chưa làm', { exact: true })).toBeVisible();
  await expect(rb.getByText('Hạn nộp 02/11', { exact: true })).toBeVisible();
  await shot(b.page, 'TC041', 6);

  // 6. T04 Chiều, Nội dung: the deadline is still 02/11/2026.
  await g.goto(T04(chieu.id, 'noi-dung'));
  const field = g.getByRole('button', { name: /^Hạn nộp Bộ 1 · Chào hỏi: / });
  await expect(field).toHaveText('02/11/2026');
  await expect(field).not.toHaveText('Đặt hạn');
  await shot(g, 'TC041', 7);
});
