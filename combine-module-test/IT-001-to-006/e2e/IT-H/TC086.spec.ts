import { expect, test } from '@playwright/test';
import {
  S02,
  S07,
  card,
  clockTo,
  curriculum,
  gvPage,
  hvPage,
  newClass,
  pick,
  scheduledExam,
  seedHv,
  shot,
  submitOnScreen,
  useItCleanup,
  vn,
} from './helpers';

useItCleanup();

test('TC086 [006:AC-14.2] [006:AC-14.3] [006:AC-14.4] [006:AC-13.3] [003:AC-13.8] Đáp án và giải thích chỉ hiện sau giờ đóng 11:00; HV cùng lớp không làm → "Không làm bài" 0/100', async ({
  browser,
}) => {
  const { page: gv } = await gvPage(browser);
  const ids = await seedHv(gv);
  const { cur } = await curriculum(gv, 'HSK1 Giao tiếp IT-H05');
  const sang = await newClass(gv, 'Lớp HSK1-H05 Sáng', cur, [ids.hv1, ids.hv2]);
  await newClass(gv, 'Lớp HSK1-H05 Chiều', cur, []);
  const NAME = 'Kiểm tra giữa kỳ HSK1 IT-H05';
  await scheduledExam(gv, {
    name: NAME,
    classIds: [sang.id],
    opensAt: vn('2026-10-31', '09:00'),
    dur: 45,
    closesAt: vn('2026-10-31', '11:00'),
  });

  // 1. 09:20 — hv1 takes the exam: Câu 1 Xin chào, Câu 2 Xin lỗi, submits.
  await clockTo(gv, vn('2026-10-31', '09:20:00'));
  const hv1 = (await hvPage(browser, ids.hv1)).page;
  await hv1.goto(S02(sang.id));
  await hv1.getByRole('link', { name: /Bài thi của lớp \(1\)/ }).click();
  await card(hv1, NAME).getByRole('button', { name: 'Vào thi' }).click();
  await hv1.getByRole('button', { name: 'Bắt đầu làm bài' }).click();
  await pick(hv1, 1, 'Xin chào');
  await pick(hv1, 2, 'Xin lỗi');
  await submitOnScreen(hv1);
  const before = async () => {
    await expect(hv1.getByLabel('50/100')).toBeVisible();
    await expect(hv1.getByText('1 / 2 điểm')).toBeVisible();
    await expect(
      hv1.getByText('Đáp án và giải thích sẽ hiển thị sau khi bài thi đóng lúc 11:00 31/10/2026.'),
    ).toBeVisible();
    await expect(hv1.getByText('Đáp án đúng:')).toHaveCount(0);
    await expect(hv1.getByText(/Giải thích:/)).toHaveCount(0);
    await expect(hv1.locator('.ex-review__row')).toHaveCount(0);
  };
  await before();
  await shot(hv1, 'TC086', 1);

  // 2. Reload S08.
  await hv1.reload();
  await before();
  await shot(hv1, 'TC086', 2);

  // 3. 11:00:15 — reload S08: answers and explanations.
  await clockTo(gv, vn('2026-10-31', '11:00:15'));
  await hv1.reload();
  await expect(hv1.getByRole('heading', { name: 'Từng câu · đáp án và giải thích' })).toBeVisible();
  const rows = hv1.locator('.ex-review__row');
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0)).toContainText('Đúng');
  await expect(rows.nth(0)).toContainText('Đáp án đúng:');
  await expect(rows.nth(0)).toContainText('Xin chào');
  await expect(rows.nth(0)).toContainText('Giải thích:');
  await expect(rows.nth(0)).toContainText('你好 = xin chào');
  await expect(rows.nth(1)).toContainText('Sai');
  await expect(rows.nth(1)).toContainText('Đáp án đúng:');
  await expect(rows.nth(1)).toContainText('Cảm ơn');
  await shot(hv1, 'TC086', 3);

  // 4. hv2 (never took it) opens S07.
  const hv2 = (await hvPage(browser, ids.hv2)).page;
  await hv2.goto(S07);
  const row = card(hv2, NAME);
  await expect(row).toContainText('Đã đóng · Không làm bài');
  await expect(row.getByRole('button', { name: 'Xem kết quả' })).toBeVisible();
  await shot(hv2, 'TC086', 4);

  // 5. "Xem kết quả".
  await row.getByRole('button', { name: 'Xem kết quả' }).click();
  await expect(hv2.getByText('Bạn đã không làm bài thi này.')).toBeVisible();
  await expect(hv2.locator('.xm-score')).toHaveText('0/100');
  await expect(hv2.getByText('你好?')).toHaveCount(0);
  await expect(hv2.getByText('Đáp án đúng:')).toHaveCount(0);
  await expect(hv2.getByText(/Giải thích:/)).toHaveCount(0);
  await shot(hv2, 'TC086', 5);
});
