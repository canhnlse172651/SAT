import { expect, test } from '@playwright/test';
import {
  GREETING_TEXT,
  S11,
  T06,
  countingSet,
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
  setDeadline,
  shot,
  step,
  studentId,
  textBlock,
} from './helpers';

test('TC031 [002:AC-16.3] [002:AC-16.4] [002:AC-16.5] [002:AC-16.9] [005:AC-18.6] [003:AC-19.3] [003:AC-19.9] T21 hiển thị bộ như S05 nhưng không có "Chưa mở"/hạn nộp; S11 của HV theo lớp; trả lời thử ở T21 không tạo lượt làm', async ({
  browser,
}) => {
  const gv = await gvLan(browser);
  const g = gv.page;
  const cur = await newCurriculum(g, 'HSK1 Giao tiếp IT-D04');
  const les = await newLesson(g, cur.id);
  const st = await step(g, les.id, 'Chào hỏi', [textBlock(GREETING_TEXT)]);
  const b1 = await exSet(g, les.id, 'Bộ 1 · Chào hỏi', greetingSet(st));
  await exSet(g, les.id, 'Bộ 2 · Số đếm', countingSet());
  await publishLesson(g, les.id);
  const hv1 = await studentId(g, 'hv1@sat.dev');
  const cls = await newClass(g, 'Lớp HSK1-D04 Sáng', cur.id, [hv1]);
  await setDeadline(g, cls.id, b1, '2026-10-31');
  const hv = await hvByEmail(browser, g, 'hv1@sat.dev');

  // 1. HV S11 tab Bài tập.
  await hv.page.goto(S11(cls.id, les.id, 'bai-tap'));
  const r1 = hvRow(hv.page, 'Bộ 1 · Chào hỏi');
  await expect(r1).toContainText('2 câu');
  await expect(r1.getByText('Hạn nộp 31/10', { exact: true })).toBeVisible();
  await expect(r1.getByText('Chưa làm', { exact: true })).toBeVisible();
  const r2 = hv.page.getByRole('group', { name: 'Bộ 2 · Số đếm — Chưa mở' });
  await expect(r2).toHaveAttribute('aria-disabled', 'true');
  await expect(r2).toContainText('Chưa mở');
  await expect(r2).toContainText('Giáo viên chưa đặt hạn nộp');
  await shot(hv.page, 'TC031', 1);

  // 2. T06 → "Xem như học viên", tab Bài tập.
  await g.goto(T06(cur.id));
  await g
    .getByRole('button', { name: 'Xem như học viên: Bài 1 · 你好' })
    .or(g.getByRole('link', { name: 'Xem như học viên: Bài 1 · 你好' }))
    .click();
  await g.getByRole('tab', { name: /^Bài tập\s*2$/ }).click();
  const items = g.locator('[data-screen="T21"] article.pv-item');
  await expect(items).toHaveCount(2);
  await expect(items.nth(0)).toHaveAttribute('aria-label', 'Bộ 1 · Chào hỏi');
  await expect(items.nth(1)).toHaveAttribute('aria-label', 'Bộ 2 · Số đếm');
  for (const k of [0, 1]) {
    await expect(items.nth(k).getByText('2 câu · Tổng điểm 10', { exact: true })).toBeVisible();
    await expect(items.nth(k).locator('.pv-question')).toHaveCount(2);
  }
  await expect(items.nth(0).getByText('你好 nghĩa là gì?')).toBeVisible();
  await expect(items.nth(0).getByText('Chọn chữ Hán của “cảm ơn”')).toBeVisible();
  await expect(items.nth(1).getByText('Chọn chữ Hán của số 1')).toBeVisible();
  await expect(items.nth(0).getByText('Luyện cho: Chào hỏi', { exact: true })).toBeVisible();
  const frame = g.locator('[data-screen="T21"] .pv-frame');
  for (const t of [/Hạn nộp/, /Chưa mở/, /Quá hạn/, /Nộp muộn/])
    await expect(frame.getByText(t)).toHaveCount(0);
  await shot(g, 'TC031', 2);

  // 3. Try "Xin chào" on question 1 of Bộ 1.
  const xin = items.nth(0).getByRole('radio', { name: /Xin chào/ });
  await xin.check();
  await expect(xin).toBeChecked();
  await expect(g.getByRole('button', { name: 'Nộp bài' })).toHaveCount(0);
  await expect(frame.getByText(/điểm \(|Đúng|Sai/)).toHaveCount(0);
  await shot(g, 'TC031', 3);

  // 4. "Mobile".
  await g
    .getByRole('radio', { name: 'Mobile' })
    .or(g.getByRole('button', { name: 'Mobile', exact: true }))
    .first()
    .click();
  const screen = g.locator('.pv-frame__screen[data-viewport="mobile"]');
  await expect(screen).toBeVisible();
  expect(Math.round((await screen.boundingBox())!.width)).toBeGreaterThanOrEqual(375);
  expect(await screen.evaluate((el) => getComputedStyle(el).width)).toBe('375px');
  await expect(g.getByRole('tab', { name: /^Bài tập/ })).toHaveAttribute('aria-selected', 'true');
  await expect(items.nth(0).getByRole('radio', { name: /Xin chào/ })).toBeChecked();
  await shot(g, 'TC031', 4);

  // 5. "Thoát xem trước"; HV reloads S11.
  await g.getByRole('button', { name: 'Thoát xem trước' }).click();
  await expect(g).toHaveURL(new RegExp(`${T06(cur.id)}$`));
  await hv.page.reload();
  await expect(r1.getByText('Chưa làm', { exact: true })).toBeVisible();
  await expect(r1.getByText('Đang làm')).toHaveCount(0);
  await expect(r2).toContainText('Chưa mở');
  await shot(hv.page, 'TC031', 5);
  await see(hv.page, 'Bộ 1 · Chào hỏi');
});
