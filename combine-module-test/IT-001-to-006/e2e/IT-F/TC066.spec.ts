import { expect, test } from '@playwright/test';
import {
  GREETING_TEXT,
  S03,
  S05,
  S11,
  T04,
  exSet,
  greetingSet,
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
  textBlock,
} from './helpers';

test('TC066 [003:AC-21.3] [004:AC-10.3] [004:AC-13.6] [005:AC-23.7] [005:AC-14.1] [003:AC-23.1] DT nút "Luyện tập" trên S03 — hàng 2: GV đặt hạn ở T04 → sau khi HV mở lại bước, nút mở S05 "Bắt đầu làm"', async ({
  browser,
}) => {
  const gv = await gvLan(browser);
  const g = gv.page;
  const cur = await newCurriculum(g, 'HSK1 Giao tiếp IT-F03');
  const les = await newLesson(g, cur.id);
  const st = await step(g, les.id, 'Chào hỏi', [textBlock(GREETING_TEXT)]);
  const b1 = await exSet(g, les.id, 'Bộ 1 · Chào hỏi', greetingSet(st));
  await publishLesson(g, les.id);
  const hv1 = await studentId(g, 'hv1@sat.dev');
  const cls = await newClass(g, 'Lớp HSK1-F03 Sáng', cur.id, [hv1]);
  const hv = await hvByEmail(browser, g, 'hv1@sat.dev');
  const h = hv.page;
  await h.goto(S03(cls.id, st));
  const btn = h.getByRole('button', { name: 'Luyện tập: Bộ 1 · Chào hỏi' });
  await expect(btn).toBeDisabled();

  // 1. T04 Nội dung: "Đặt hạn" for Bộ 1 → 31/10/2026 → "Áp dụng".
  await g.goto(T04(cls.id, 'noi-dung'));
  const field = g.getByRole('button', { name: /^Hạn nộp Bộ 1 · Chào hỏi: / });
  await expect(field).toHaveText('Đặt hạn');
  await field.click();
  const pop = g.getByRole('dialog', { name: 'Hạn nộp Bộ 1 · Chào hỏi' });
  await pop.getByRole('button', { name: '31 tháng 10 năm 2026', exact: true }).click();
  await pop.getByRole('button', { name: 'Áp dụng' }).click();
  await see(g, 'Đã đặt hạn nộp 23:59 31/10/2026. Nhắc học viên chưa làm lúc 08:00 ngày hạn.');
  await expect(field).toHaveText('31/10/2026');
  await shot(g, 'TC066', 1);

  // 2. HV (no reload) taps the button: still "Chưa mở", nothing opens.
  const url = h.url();
  await btn.click({ force: true });
  await expect(h).toHaveURL(url);
  await expect(btn).toBeDisabled();
  await expect(h.locator('.sv-practice__row').getByText('Chưa mở', { exact: true })).toBeVisible();
  await shot(h, 'TC066', 2);

  // 3. Re-open the step from S11.
  await h.locator('.sv-back').click();
  await expect(h).toHaveURL(new RegExp(`${S11(cls.id, les.id)}(\\?.*)?$`));
  await h.getByRole('tab', { name: /^Bài học/ }).click();
  await hvRow(h, 'Chào hỏi').click();
  const link = h.getByRole('link', { name: 'Luyện tập: Bộ 1 · Chào hỏi' });
  await link.scrollIntoViewIfNeeded();
  await expect(link).toBeVisible();
  await expect(h.locator('.sv-practice').getByText('Chưa mở', { exact: true })).toHaveCount(0);
  await shot(h, 'TC066', 3);

  // 4. Tap: S05 of Bộ 1.
  await link.click();
  await expect(h).toHaveURL(new RegExp(`${S05(cls.id, b1)}$`));
  const s05 = h.locator('[data-screen="S05"]');
  await expect(s05.getByText('Bài 1 · 你好', { exact: true })).toBeVisible();
  await expect(s05.getByRole('heading', { name: 'Bộ 1 · Chào hỏi' })).toBeVisible();
  await expect(s05.getByText('Hạn nộp 31/10', { exact: true })).toBeVisible();
  await expect(s05.getByText('Chưa làm', { exact: true })).toBeVisible();
  await expect(s05.getByRole('link', { name: 'Luyện tập cho: Chào hỏi' })).toBeVisible();
  await expect(s05.getByRole('button', { name: 'Bắt đầu làm' })).toBeVisible();
  await shot(h, 'TC066', 4);
});
