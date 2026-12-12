import { expect, test } from '@playwright/test';
import {
  GREETING_TEXT,
  S03,
  S05,
  T07,
  countingSet,
  exSet,
  greetingSet,
  gvLan,
  hvByEmail,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  see,
  setDeadline,
  shot,
  step,
  studentId,
  textBlock,
} from './helpers';

test('TC070 [005:AC-22.3] [005:AC-22.6] [004:AC-10.3] [002:AC-18.2] Lưu trữ một bộ được liên kết → nút "Luyện tập" của bộ đó biến khỏi S03; khôi phục → nút trở lại đúng thứ tự', async ({
  browser,
}) => {
  const gv = await gvLan(browser);
  const g = gv.page;
  const cur = await newCurriculum(g, 'HSK1 Giao tiếp IT-F07');
  const les = await newLesson(g, cur.id);
  const st = await step(g, les.id, 'Chào hỏi', [textBlock(GREETING_TEXT)]);
  const b1 = await exSet(g, les.id, 'Bộ 1 · Chào hỏi', greetingSet(st));
  const b2 = await exSet(g, les.id, 'Bộ 2 · Số đếm', countingSet(st));
  await publishLesson(g, les.id);
  const hv1 = await studentId(g, 'hv1@sat.dev');
  const cls = await newClass(g, 'Lớp HSK1-F07 Sáng', cur.id, [hv1]);
  await setDeadline(g, cls.id, b1, '2026-10-31');
  await setDeadline(g, cls.id, b2, '2026-10-31');
  const hv = await hvByEmail(browser, g, 'hv1@sat.dev');
  const h = hv.page;
  const practice = h.locator('.sv-practice').getByRole('link');

  // 1. Archive Bộ 1: no confirmation.
  await g.goto(T07(cur.id, les.id));
  await g.getByRole('tab', { name: /^Bài tập/ }).click();
  const item = g.locator(`[data-item="${b1}"]`);
  await item.getByRole('button', { name: 'Lưu trữ' }).click();
  await expect(g.getByRole('alertdialog')).toHaveCount(0);
  await see(g, 'Đã lưu trữ · Đã lưu');
  await shot(g, 'TC070', 1);

  // 2. HV S03: only "Luyện tập: Bộ 2 · Số đếm".
  await h.goto(S03(cls.id, st));
  await see(h, GREETING_TEXT);
  await expect(practice).toHaveCount(1);
  await expect(practice.first()).toHaveText(/Luyện tập: Bộ 2 · Số đếm/);
  await expect(h.getByText('Luyện tập: Bộ 1 · Chào hỏi')).toHaveCount(0);
  await shot(h, 'TC070', 2);

  // 3. "Hiện mục lưu trữ (1)" → "Khôi phục".
  await g
    .getByRole('toolbar', { name: 'Phần Bài tập' })
    .getByRole('switch', { name: 'Hiện mục lưu trữ (1)' })
    .click();
  await item.getByRole('button', { name: 'Khôi phục' }).click();
  await see(g, 'Đã khôi phục · Đã lưu');
  await expect(item.locator('.cur-item__ord')).toHaveText('1');
  await expect(item.getByText('Đã xuất bản', { exact: true }).first()).toBeVisible();
  await shot(g, 'TC070', 3);

  // 4. HV re-opens S03: Bộ 1 then Bộ 2, both open S05.
  await h.goto(S03(cls.id, st));
  await expect(practice).toHaveCount(2);
  await expect(practice.nth(0)).toHaveText(/Luyện tập: Bộ 1 · Chào hỏi/);
  await expect(practice.nth(1)).toHaveText(/Luyện tập: Bộ 2 · Số đếm/);
  await shot(h, 'TC070', 4);
  await practice.nth(0).click();
  await expect(h).toHaveURL(new RegExp(`${S05(cls.id, b1)}$`));
  await expect(h.locator('[data-screen="S05"]')).toBeVisible();
  await h.goto(S03(cls.id, st));
  await practice.nth(1).click();
  await expect(h).toHaveURL(new RegExp(`${S05(cls.id, b2)}$`));
  await expect(h.locator('[data-screen="S05"]')).toBeVisible();
});
