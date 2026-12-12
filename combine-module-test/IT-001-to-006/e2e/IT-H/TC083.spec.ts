import { expect, test } from '@playwright/test';
import {
  S02,
  S07,
  S08,
  T16,
  card,
  clockTo,
  curriculum,
  ensureGv,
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

test('TC083 [006:AC-7.2] [006:AC-13.4] [006:AC-8.4] [003:AC-13.8] [006:AC-15.2] HV thuộc cả 2 lớp được giao chỉ có 1 lượt: nộp từ lớp Sáng thì lối vào lớp Chiều hiện "Đã nộp · 50/100" + "Xem kết quả", T16 cả 2 lớp cùng điểm', async ({
  browser,
}) => {
  const { page: gv } = await gvPage(browser);
  const ids = await seedHv(gv);
  const { cur } = await curriculum(gv, 'HSK1 Giao tiếp IT-H02');
  const sang = await newClass(gv, 'Lớp HSK1-H02 Sáng', cur, [ids.hv2]);
  const chieu = await newClass(gv, 'Lớp HSK1-H02 Chiều', cur, [ids.hv2]);
  const NAME = 'Kiểm tra giữa kỳ HSK1 IT-H02';
  const ex = await scheduledExam(gv, {
    name: NAME,
    classIds: [sang.id, chieu.id],
    opensAt: vn('2026-10-31', '09:00'),
    dur: 45,
    closesAt: vn('2026-10-31', '11:00'),
  });

  // 1. 09:05 — hv2: S02 Sáng → "Bài thi của lớp (1)".
  await clockTo(gv, vn('2026-10-31', '09:05:00'));
  const hv = (await hvPage(browser, ids.hv2)).page;
  await hv.goto(S02(sang.id));
  await hv.getByRole('link', { name: /Bài thi của lớp \(1\)/ }).click();
  await expect(hv).toHaveURL(new RegExp(`${S07}$`));
  await expect(hv.locator('article')).toHaveCount(1);
  const row = card(hv, NAME);
  await expect(row).toContainText(sang.name);
  await expect(row).toContainText(chieu.name);
  await expect(row).toContainText('Đang mở · đóng lúc 11:00 31/10/2026');
  await expect(row.getByRole('button', { name: 'Vào thi' })).toBeVisible();
  await shot(hv, 'TC083', 1);

  // 2. "Vào thi" → "Bắt đầu làm bài", Câu 1 Xin chào, Câu 2 Xin lỗi, "Nộp bài" ×2.
  await row.getByRole('button', { name: 'Vào thi' }).click();
  await hv.getByRole('button', { name: 'Bắt đầu làm bài' }).click();
  await pick(hv, 1, 'Xin chào');
  await pick(hv, 2, 'Xin lỗi');
  await submitOnScreen(hv);
  await expect(hv.getByText(/Đã nộp lúc 09:0\d 31\/10\/2026/)).toBeVisible();
  await expect(hv.getByLabel('50/100')).toBeVisible();
  await expect(hv.getByText('1 / 2 điểm')).toBeVisible();
  await expect(hv.getByText('Bạn chỉ làm bài thi này một lần.')).toBeVisible();
  await expect(
    hv.getByText('Đáp án và giải thích sẽ hiển thị sau khi bài thi đóng lúc 11:00 31/10/2026.'),
  ).toBeVisible();
  await shot(hv, 'TC083', 2);

  // 3. S02 Chiều → "Bài thi của lớp (1)".
  await hv.goto(S02(chieu.id));
  await hv.getByRole('link', { name: /Bài thi của lớp \(1\)/ }).click();
  await expect(hv.locator('article')).toHaveCount(1);
  await expect(row).toContainText('Đã nộp · 50/100');
  await expect(row.getByRole('button', { name: 'Xem kết quả' })).toBeVisible();
  await expect(row.getByRole('button', { name: 'Vào thi' })).toHaveCount(0);
  await shot(hv, 'TC083', 3);

  // 4. S08 directly: no new attempt, the existing result.
  await hv.goto(S08(ex.id));
  await expect(hv.getByLabel('50/100')).toBeVisible();
  await expect(hv.getByRole('button', { name: 'Bắt đầu làm bài' })).toHaveCount(0);
  await shot(hv, 'TC083', 4);

  // 5. GV T16, class Sáng then Chiều.
  await ensureGv(gv);
  await gv.goto(T16(ex.id));
  const picker = gv.getByRole('group', { name: 'Chọn lớp' });
  const times: string[] = [];
  for (const c of [sang, chieu]) {
    await picker.getByRole('button', { name: c.name }).click();
    await expect(picker.getByRole('button', { name: c.name })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    const r = gv.locator('tbody tr', { hasText: 'Học viên Hai' });
    await expect(r).toContainText('Đã nộp');
    await expect(r).toContainText('50/100');
    times.push((await r.locator('td').nth(3).innerText()).trim());
    await shot(gv, 'TC083', `5-${c.name.endsWith('Sáng') ? 'sang' : 'chieu'}`);
  }
  expect(times[0]).toMatch(/31\/10\/2026 09:0\d/);
  expect(times[1]).toBe(times[0]);
});
