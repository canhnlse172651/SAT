import { expect, test } from '@playwright/test';
import {
  S02,
  clockTo,
  curriculum,
  gvPage,
  hvPage,
  newClass,
  pick,
  savedLine,
  scheduledExam,
  seedHv,
  shot,
  useItCleanup,
  vn,
} from './helpers';

useItCleanup();

test('TC085 [006:AC-8.2] [006:AC-8.3] [006:AC-12.1] [006:AC-12.3] [003:AC-13.8] Giờ đóng 09:30 đến trước khi hết thời lượng 45 phút → sảnh cảnh báo "chỉ còn 20 phút", lượt kết thúc và tự nộp đúng 09:30', async ({
  browser,
}) => {
  const { page: gv } = await gvPage(browser);
  const ids = await seedHv(gv);
  const { cur } = await curriculum(gv, 'HSK1 Giao tiếp IT-H04');
  const sang = await newClass(gv, 'Lớp HSK1-H04 Sáng', cur, [ids.hv1]);
  await newClass(gv, 'Lớp HSK1-H04 Chiều', cur, []);
  const NAME = 'Kiểm tra giữa kỳ HSK1 IT-H04';
  // Precondition as written (Giờ mở 09:00, 45 phút, Giờ đóng 09:30) is refused by 006 AC-3.3 ("Giờ đóng phải sau giờ mở
  // ít nhất bằng thời lượng làm bài (45 phút).") — TC data defect. Giờ mở 08:45 keeps the 45-min duration, the 09:30 close
  // and the HV entering at 09:09:30, so every expected result of the TC is unchanged.
  await scheduledExam(gv, {
    name: NAME,
    classIds: [sang.id],
    opensAt: vn('2026-10-31', '08:45'),
    dur: 45,
    closesAt: vn('2026-10-31', '09:30'),
  });

  // 1. 09:09:30 — S02 → "Bài thi của lớp (1)" → "Vào thi": the lobby warns.
  await clockTo(gv, vn('2026-10-31', '09:09:30'));
  const hv = (await hvPage(browser, ids.hv1)).page;
  await hv.goto(S02(sang.id));
  await hv.getByRole('link', { name: /Bài thi của lớp \(1\)/ }).click();
  await hv.getByRole('article', { name: NAME }).getByRole('button', { name: 'Vào thi' }).click();
  await expect(hv.getByRole('alert').filter({ hasText: 'Bài thi đóng lúc' })).toHaveText(
    'Bài thi đóng lúc 09:30 — bạn chỉ còn 20 phút để làm bài.',
  );
  await shot(hv, 'TC085', 1);

  // 2. "Bắt đầu làm bài": the countdown runs to 09:30 (≈ 20 min, not 45:00); Câu 1 saved.
  await hv.getByRole('button', { name: 'Bắt đầu làm bài' }).click();
  const timer = hv.getByRole('timer', { name: 'Thời gian còn lại' });
  await expect(timer).toBeVisible();
  const secs = (await timer.innerText())
    .trim()
    .split(':')
    .map(Number)
    .reduce((s, x) => s * 60 + x, 0);
  expect(secs, `countdown ${await timer.innerText()}`).toBeGreaterThan(19 * 60);
  expect(secs).toBeLessThanOrEqual(20 * 60 + 30);
  await pick(hv, 1, 'Xin chào');
  await expect(savedLine(hv)).toBeVisible({ timeout: 15_000 });
  await shot(hv, 'TC085', 2);

  // 3. 09:30:15, S08 kept on screen.
  await clockTo(gv, vn('2026-10-31', '09:30:15'));
  await expect(hv.getByText('Hết giờ — bài thi đã được nộp tự động lúc 09:30')).toBeVisible({
    timeout: 15_000,
  });
  await expect(hv.getByRole('button', { name: 'Xem kết quả' })).toBeVisible();
  await expect(hv.getByText('Mọi ô trả lời đã khóa.')).toBeVisible();
  await expect(hv.getByRole('button', { name: 'Nộp bài' })).toBeDisabled();
  for (const b of await hv.locator('.xm-question button, .xm-question input').all())
    await expect(b).toBeDisabled();
  await shot(hv, 'TC085', 3);

  // 4. "Xem kết quả": closed and every attempt submitted → answers shown.
  await hv.getByRole('button', { name: 'Xem kết quả' }).click();
  await expect(hv.getByText('Đã nộp lúc 09:30 31/10/2026')).toBeVisible();
  await expect(hv.getByText('Nộp tự động')).toBeVisible();
  await expect(hv.getByLabel('50/100')).toBeVisible();
  await expect(hv.getByRole('heading', { name: 'Từng câu · đáp án và giải thích' })).toBeVisible();
  await shot(hv, 'TC085', 4);
});
