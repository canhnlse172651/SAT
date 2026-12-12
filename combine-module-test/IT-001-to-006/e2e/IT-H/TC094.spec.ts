import { expect, test } from '@playwright/test';
import {
  T10,
  clockTo,
  curriculum,
  ensureGv,
  gvPage,
  hvPage,
  newClass,
  pick,
  savedLine,
  scheduledExam,
  seedHv,
  shot,
  startOnScreen,
  useItCleanup,
  vn,
} from './helpers';

useItCleanup();

test('TC094 [006:AC-15.5] [006:AC-15.1] [005:AC-20.7] [005:AC-20.3] GV mở T14 từ T16 xem bài nộp bài thi (nộp tự động) ở chế độ chỉ đọc với phần đầu bài thi', async ({
  browser,
}) => {
  const { page: gv } = await gvPage(browser);
  const ids = await seedHv(gv);
  const { cur } = await curriculum(gv, 'HSK1 Giao tiếp IT-H13');
  const sang = await newClass(gv, 'Lớp HSK1-H13 Sáng', cur, [ids.hv2]);
  await newClass(gv, 'Lớp HSK1-H13 Chiều', cur, []);
  const NAME = 'Kiểm tra giữa kỳ HSK1 IT-H13';
  await scheduledExam(gv, {
    name: NAME,
    classIds: [sang.id],
    opensAt: vn('2026-10-31', '09:00'),
    dur: 45,
    closesAt: vn('2026-10-31', '11:00'),
  });

  // 1. 09:05 — hv2 starts, Câu 1 "Xin chào", saved, closes the tab.
  await clockTo(gv, vn('2026-10-31', '09:05:00'));
  const hv = await hvPage(browser, ids.hv2);
  await startOnScreen(hv.page, NAME);
  await pick(hv.page, 1, 'Xin chào');
  await expect(savedLine(hv.page)).toBeVisible({ timeout: 15_000 });
  await shot(hv.page, 'TC094', 1);
  await hv.page.close();

  // 2. 09:50:30 — GV: T10 → "Xem kết quả" of the exam (T16), class Sáng.
  await clockTo(gv, vn('2026-10-31', '09:50:30'));
  await ensureGv(gv);
  await gv.goto(T10);
  await gv.locator('tr', { hasText: NAME }).getByRole('link', { name: 'Xem kết quả' }).click();
  await expect(gv.locator('[data-screen="T16"]')).toBeVisible();
  await expect(gv.locator('.page-sub')).toContainText(NAME);
  await expect(gv.locator('.page-sub')).toContainText('Đang mở');
  const meta = gv.locator('.xm-meta');
  await expect(meta).toContainText('Giờ mở 31/10/2026 09:00');
  await expect(meta).toContainText('Thời lượng 45 phút');
  await expect(meta).toContainText('Giờ đóng 31/10/2026 11:00');
  await expect(gv.getByText(`Lớp được giao: ${sang.name}`)).toBeVisible();
  const r = gv.locator('tbody tr', { hasText: 'Học viên Hai' });
  await expect(r).toContainText('Đã nộp');
  await expect(r).toContainText('50/100');
  await expect(r).toContainText('Nộp tự động');
  await expect(r.locator('td').nth(4)).toHaveText(/^45 phút/);
  await shot(gv, 'TC094', 2);

  // 3. "Xem bài nộp" → T14 read-only.
  await r.getByRole('link', { name: 'Xem bài nộp' }).click();
  await expect(gv.getByRole('heading', { name: 'Xem bài nộp' })).toBeVisible();
  const facts = gv.locator('dl');
  await expect(facts).toContainText('Học viên Hai');
  await expect(facts).toContainText(sang.name);
  await expect(facts).toContainText(NAME);
  await expect(facts).toContainText('31/10/2026 09:05');
  await expect(facts).toContainText('31/10/2026 09:50');
  await expect(facts).toContainText('45 phút');
  await expect(facts).toContainText('Nộp tự động');
  await shot(gv, 'TC094', 3);
  const rows = gv.locator('.ex-review__row');
  await expect(rows).toHaveCount(2);
  for (const k of [0, 1]) {
    await expect(rows.nth(k).locator('.qv-prompt')).toBeVisible();
    await expect(rows.nth(k)).toContainText('Câu trả lời:');
    await expect(rows.nth(k)).toContainText('Đáp án đúng:');
  }
  const main = gv.locator('[data-screen="T14"]');
  for (const absent of ['Bài 1 · 你好', 'Bộ 1', 'Hạn nộp', 'Nộp muộn'])
    await expect(main.getByText(absent)).toHaveCount(0);
  await expect(main.locator('input, textarea, select')).toHaveCount(0);
  await expect(main.getByRole('button')).toHaveCount(0);
  // 005 AC-20.7 (cited by the TC): score written "<điểm> / 100".
  await expect.soft(facts, 'score "50 / 100" (005 AC-20.7)').toContainText('50 / 100');
});
