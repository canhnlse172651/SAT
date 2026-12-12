import { expect, test, type Page } from '@playwright/test';
import {
  GREETING_TEXT,
  S01,
  S02,
  S03,
  exSet,
  greetingSet,
  gvLan,
  hvByEmail,
  hvRow,
  newClass,
  newCurriculum,
  newLesson,
  ok,
  publishLesson,
  resetClock,
  see,
  shot,
  step,
  studentId,
  textBlock,
} from './helpers';

let gvPage: Page | null = null;
test.afterEach(async () => {
  if (gvPage) await resetClock(gvPage);
});

test('TC033 [003:AC-14.1] [003:AC-14.2] [003:AC-14.3] [004:AC-13.2] [004:AC-13.3] [005:AC-23.7] Biên mở lớp: 01/11/2026 23:59:5x VN nội dung vẫn đóng; 02/11/2026 00:00:00 VN lớp tự chuyển "Đang học"', async ({
  browser,
}) => {
  const gv = await gvLan(browser);
  const g = gv.page;
  gvPage = g;
  await resetClock(g);
  const cur = await newCurriculum(g, 'HSK1 Giao tiếp IT-D06');
  const les = await newLesson(g, cur.id);
  const st = await step(g, les.id, 'Chào hỏi', [textBlock(GREETING_TEXT)]);
  await exSet(g, les.id, 'Bộ 1 · Chào hỏi', greetingSet());
  await publishLesson(g, les.id);
  const hv1 = await studentId(g, 'hv1@sat.dev');
  await newClass(g, 'Lớp HSK1-D06 Sáng', cur.id, [hv1], '2026-10-26');
  const chieu = await newClass(g, 'Lớp HSK1-D06 Chiều', cur.id, [hv1], '2026-11-02');
  const hv = await hvByEmail(browser, g, 'hv1@sat.dev');
  await hv.page.goto(S02(chieu.id));
  await see(hv.page, 'Lớp sẽ bắt đầu vào ngày 02/11/2026. Nội dung sẽ mở từ ngày này.');

  // 1. advanceMs 0 → now.
  const r0 = await ok(g, 'POST', '/dev/clock', { advanceMs: 0 });
  const t0 = Date.parse(r0.now);
  expect(Math.abs(t0 - Date.now())).toBeLessThan(5_000);

  // 2. To 01/11/2026 23:59:55 VN.
  const target = Date.parse('2026-11-01T16:59:55.000Z');
  const r1 = await ok(g, 'POST', '/dev/clock', { advanceMs: target - t0 });
  expect(Math.abs(Date.parse(r1.now) - target)).toBeLessThan(2_000);
  const t1 = Date.now();

  // 3. Within 5 s: S02 and S03 of the upcoming class are still closed.
  await hv.page.reload();
  await see(hv.page, 'Lớp sẽ bắt đầu vào ngày 02/11/2026. Nội dung sẽ mở từ ngày này.');
  await hv.page.goto(S03(chieu.id, st));
  await see(hv.page, 'Lớp chưa bắt đầu. Nội dung sẽ mở từ ngày 02/11/2026.');
  expect(Date.now() - t1, 'step 3 done within 5 s of the clock move').toBeLessThan(5_000);
  await shot(hv.page, 'TC033', 3);

  // 4. +5 s → 02/11/2026 00:00:00 VN.
  const r2 = await ok(g, 'POST', '/dev/clock', { advanceMs: 5_000 });
  expect(Date.parse(r2.now)).toBeGreaterThanOrEqual(Date.parse('2026-11-01T17:00:00.000Z'));

  // 5. S01 → class card "Đang học"; S02 lists the Bài and "Thành viên (1)".
  await hv.page.goto(S01);
  const card = hv.page.getByRole('link', { name: /Lớp HSK1-D06 Chiều/ });
  await expect(async () => {
    await hv.page.reload();
    await expect(card.getByText('Đang học', { exact: true })).toBeVisible({ timeout: 3_000 });
  }).toPass({ timeout: 60_000 });
  await card.click();
  await expect(hvRow(hv.page, 'Bài 1 · 你好')).toBeVisible();
  await expect(hv.page.getByText('Thành viên (1)', { exact: true })).toBeVisible();
  await shot(hv.page, 'TC033', 5);

  // 6. S11 → Bài học → "Chào hỏi"; Bài tập tab has Bộ 1 "Chưa mở".
  await hvRow(hv.page, 'Bài 1 · 你好').click();
  await hv.page.getByRole('tab', { name: /^Bài tập/ }).click();
  await expect(hv.page.getByRole('group', { name: 'Bộ 1 · Chào hỏi — Chưa mở' })).toContainText(
    'Chưa mở',
  );
  await hv.page.getByRole('tab', { name: /^Bài học/ }).click();
  await hvRow(hv.page, 'Chào hỏi').click();
  await see(hv.page, GREETING_TEXT);
  await shot(hv.page, 'TC033', 6);

  // 7. Clock back to real time.
  await resetClock(g);
  const r3 = await ok(g, 'POST', '/dev/clock', { advanceMs: 0 });
  expect(Math.abs(Date.parse(r3.now) - Date.now())).toBeLessThan(5_000);
});
