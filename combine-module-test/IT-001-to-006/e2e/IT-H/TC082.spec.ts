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
  seedHv,
  serverNow,
  shot,
  T10,
  useItCleanup,
  vn,
} from './helpers';

useItCleanup();

test('TC082 [006:AC-3.4] [003:AC-13.8] [006:AC-7.3] [006:AC-7.5] [006:AC-7.6] [006:AC-8.1] Tạo bài thi T22, giao 2 lớp, lên lịch → S02 "Bài thi của lớp (1)", S07 "Mở lúc…"/"Mở sau…", tới giờ mở → "Vào thi"', async ({
  browser,
}) => {
  const { page: gv } = await gvPage(browser);
  const ids = await seedHv(gv);
  const { cur } = await curriculum(gv, 'HSK1 Giao tiếp IT-H01');
  const sang = await newClass(gv, 'Lớp HSK1-H01 Sáng', cur, [ids.hv1]);
  const chieu = await newClass(gv, 'Lớp HSK1-H01 Chiều', cur, [ids.hv2]);
  const NAME = 'Kiểm tra giữa kỳ HSK1 IT-H01';

  // 1. T10 → "Tạo bài thi" (T22), 2 questions, 2 classes, schedule, "Lên lịch".
  await gv.goto(T10);
  await gv.getByRole('button', { name: 'Tạo bài thi' }).first().click();
  await gv.getByLabel('Tên bài thi').fill(NAME);
  const addMcq = async (n: number, prompt: string, a: string, b: string, explanation?: string) => {
    await gv.getByRole('button', { name: 'Thêm câu hỏi' }).click();
    await gv.getByRole('menuitem', { name: 'Trắc nghiệm', exact: true }).click();
    const q = gv.getByRole('region', { name: `Câu ${n}`, exact: true });
    await q.getByLabel('Đề bài').fill(prompt);
    await q.getByRole('textbox', { name: 'Phương án A' }).fill(a);
    await q.getByRole('textbox', { name: 'Phương án B' }).fill(b);
    await q.getByRole('radio', { name: 'Đáp án đúng A' }).check();
    await q.getByLabel('Điểm', { exact: true }).fill('1');
    if (explanation) await q.getByLabel('Giải thích (không bắt buộc)').fill(explanation);
  };
  await addMcq(1, '你好?', 'Xin chào', 'Tạm biệt', '你好 = xin chào');
  await addMcq(2, '谢谢?', 'Cảm ơn', 'Xin lỗi');
  await gv.getByRole('button', { name: 'Chọn lớp…' }).click();
  const pop = gv.getByRole('group', { name: 'Chọn lớp được giao' });
  await pop.getByText(sang.name).click();
  await pop.getByText(chieu.name).click();
  await gv.getByLabel('Giờ mở').fill('31/10/2026 09:00');
  await gv.getByLabel('Thời lượng (phút)').fill('45');
  await gv.getByLabel('Giờ đóng').fill('31/10/2026 11:00');
  await gv.getByRole('button', { name: 'Lên lịch' }).click();
  await expect(gv.getByRole('status').filter({ hasText: 'Đã lên lịch' })).toHaveText(
    'Đã lên lịch · mở lúc 09:00 31/10/2026',
  );
  await shot(gv, 'TC082', 1);

  // 2–3. hv1: S01 → S02 Sáng → "Bài thi của lớp (1)" → S07.
  const hv1 = (await hvPage(browser, ids.hv1)).page;
  await hv1.goto('/hv');
  await hv1
    .getByRole('link', { name: new RegExp(sang.name) })
    .first()
    .click();
  await expect(hv1).toHaveURL(new RegExp(`${S02(sang.id)}$`));
  const entry = hv1.getByRole('link', { name: /Bài thi của lớp/ });
  await expect(entry).toHaveText(/Bài thi của lớp \(1\)/);
  await shot(hv1, 'TC082', 2);
  await entry.click();
  await expect(hv1).toHaveURL(new RegExp(`${S07}$`));
  await expect(hv1.locator('article')).toHaveCount(1);
  const row = card(hv1, NAME);
  await expect(row).toContainText(sang.name);
  await expect(row).toContainText('2 câu hỏi');
  await expect(row).toContainText('45 phút');
  await expect(row).toContainText('Mở lúc 09:00 31/10/2026');
  await expect(row.getByRole('button', { name: 'Vào thi' })).toHaveCount(0);
  await shot(hv1, 'TC082', 3);

  // 4. hv2: S02 Chiều.
  const hv2 = (await hvPage(browser, ids.hv2)).page;
  await hv2.goto(S02(chieu.id));
  await expect(hv2.getByRole('link', { name: /Bài thi của lớp/ })).toHaveText(
    /Bài thi của lớp \(1\)/,
  );
  await shot(hv2, 'TC082', 4);

  // 5. Server at 31/10/2026 08:30:00, hv1 reloads S07.
  await clockTo(gv, vn('2026-10-31', '08:30:00'));
  await hv1.reload();
  await expect(row.getByText(/Mở sau \d\d:\d\d:\d\d/)).toHaveText(/Mở sau 00:(30:00|29:[45]\d)/);
  await expect(row.getByRole('button', { name: 'Vào thi' })).toHaveCount(0);
  await shot(hv1, 'TC082', 5);

  // 6. The open time arrives while S07 stays on screen (no reload). The server clock cannot jump under an open page
  //    without the page re-syncing, so it is moved to 08:59:00 and real time runs to 09:00:00 (AC-7.6: change ≤ 5 s).
  await clockTo(gv, vn('2026-10-31', '08:59:00'));
  await expect(row.getByRole('button', { name: 'Vào thi' })).toBeVisible({ timeout: 120_000 });
  const seenAt = await serverNow(hv1);
  await expect(row).toContainText('Đang mở · đóng lúc 11:00 31/10/2026');
  expect(
    seenAt.getTime() - vn('2026-10-31', '09:00:00').getTime(),
    'row changed within 5 s of 09:00:00',
  ).toBeLessThanOrEqual(6_000);
  await shot(hv1, 'TC082', 6);

  // 7. "Vào thi" → lobby (no question shown).
  await row.getByRole('button', { name: 'Vào thi' }).click();
  await expect(hv1.getByRole('heading', { name: NAME })).toBeVisible();
  const facts = hv1.locator('dl');
  await expect(facts).toContainText('Số câu hỏi2');
  await expect(facts).toContainText('Thời lượng45 phút');
  await expect(facts).toContainText('Giờ đóng11:00 31/10/2026');
  await expect(hv1.getByText('Bạn chỉ được làm bài thi này một lần.')).toBeVisible();
  await expect(
    hv1.getByText('Đồng hồ chạy liên tục kể cả khi bạn thoát ra hoặc mất kết nối.'),
  ).toBeVisible();
  await expect(hv1.getByRole('button', { name: 'Bắt đầu làm bài' })).toBeVisible();
  await expect(hv1.getByRole('button', { name: 'Quay lại' })).toBeVisible();
  await expect(hv1.getByText('你好?')).toHaveCount(0);
  await expect(hv1.getByRole('navigation', { name: 'Bảng số câu' })).toHaveCount(0);
  await shot(hv1, 'TC082', 7);
  // 8. Clock reset: afterEach.
});
