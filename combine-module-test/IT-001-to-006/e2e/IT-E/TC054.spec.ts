import { expect, test } from '@playwright/test';
import {
  SEED,
  T04,
  api,
  choose,
  curriculum,
  deadlineButton,
  deadlinePopover,
  gvPage,
  hvPage,
  newClass,
  openExerciseTab,
  outbox,
  pickDay,
  s05,
  saveStatus,
  seedIds,
  setRow,
  shot,
  submitOnScreen,
  useCleanup,
} from './helpers';

useCleanup();

test('TC054 [003:AC-21.4] [003:AC-23.4] [005:AC-23.1] [005:AC-23.2] [003:AC-24.2] Đặt hạn ngày đã qua 29/10/2026 → bộ "Quá hạn" ngay nhưng vẫn làm và nộp được (bài nộp "Nộp muộn"), không có thư nhắc', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  const ids = await seedIds(gv);
  const g = await curriculum(gv, 'E07');
  const cls = await newClass(gv, g.cur, [ids.hv1], 'Lớp HSK1-E07 Sáng');
  const hv = await hvPage(browser, ids.hv1);

  // 1. T04 → Nội dung → "Đặt hạn" → 29/10/2026.
  await gv.goto(T04(cls.id, 'noi-dung'));
  await deadlineButton(gv).click();
  const pop = deadlinePopover(gv);
  await pickDay(pop, '2026-10-29');
  await expect(
    pop.getByText('Ngày đã qua — học viên chưa làm sẽ thấy “Quá hạn” ngay và không có thư nhắc.', {
      exact: true,
    }),
  ).toBeVisible();
  await expect(pop.getByRole('button', { name: 'Áp dụng' })).toBeEnabled();
  await shot(gv, 'TC054', 1);

  // 2. "Áp dụng".
  await pop.getByRole('button', { name: 'Áp dụng' }).click();
  await expect(deadlineButton(gv)).toHaveText('29/10/2026');
  await expect(
    gv.getByText(
      'Đã đặt hạn 29/10/2026 — ngày đã qua: học viên chưa làm thấy “Quá hạn”, không gửi nhắc.',
      { exact: true },
    ),
  ).toBeVisible();
  await shot(gv, 'TC054', 2);

  // 3. ≥ 5 s later: S11 tab Bài tập.
  await hv.waitForTimeout(5000);
  await openExerciseTab(hv, cls.id, g.les);
  await expect(setRow(hv)).toContainText('Quá hạn');
  await expect(setRow(hv)).toContainText('Hạn nộp 29/10');
  await expect(setRow(hv)).toHaveAttribute('href', /bai-tap/);
  await shot(hv, 'TC054', 3);

  // 4. Row → "Bắt đầu làm" → "Xin chào" → "Nộp bài" → "Nộp bài".
  await setRow(hv).click();
  await s05(hv).getByRole('button', { name: 'Bắt đầu làm' }).click();
  await choose(hv, 'Xin chào');
  await expect(saveStatus(hv)).toHaveText('Đã lưu');
  const dlg = await submitOnScreen(hv);
  await expect(dlg).toContainText('1 câu chưa hoàn thành: 2');
  await shot(hv, 'TC054', '4a');
  await dlg.getByRole('button', { name: 'Nộp bài' }).click();
  const s06 = hv.locator('[data-screen="S06"]');
  await expect(
    s06.getByText('Nộp muộn sau hạn 23:59 29/10/2026 · vẫn được tính điểm đầy đủ'),
  ).toBeVisible();
  await expect(s06.getByText(/^1(,0)? \/ 2(,0)? điểm \(50%\)$/)).toBeVisible();
  await shot(hv, 'TC054', 4);

  // 5. Reminder sweep, then hv1's deadline reminders.
  await api(gv, 'POST', '/api/dev/classes/reminders/run', { reset: true });
  const mails = await outbox(gv, SEED.hv1, 'deadline_reminder');
  expect(mails.filter((m) => m.subject.includes(cls.name))).toHaveLength(0);
  expect(mails, 'hv1 has no deadline reminder at all').toHaveLength(0);
});
