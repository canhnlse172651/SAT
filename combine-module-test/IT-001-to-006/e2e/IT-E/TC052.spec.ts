import { expect, test } from '@playwright/test';
import {
  S05,
  SET_TITLE,
  T04,
  choose,
  curriculum,
  deadlineButton,
  deadlinePopover,
  goToQuestion,
  gvPage,
  hvPage,
  newClass,
  openExerciseTab,
  pickDay,
  s05,
  saveStatus,
  seedIds,
  setDeadline,
  setRow,
  shot,
  useCleanup,
} from './helpers';

useCleanup();

test('TC052 [005:AC-23.9] [005:AC-23.11] [003:AC-21.6] [003:AC-21.8] [005:AC-23.10] [005:AC-14.7] HV đang làm dở thì GV xóa hạn → lưu bị từ chối "Bài tập chưa mở…", bộ "Chưa mở"; GV đặt lại hạn → "Tiếp tục làm" thấy câu trả lời cũ', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  const ids = await seedIds(gv);
  const g = await curriculum(gv, 'E05');
  const cls = await newClass(gv, g.cur, [ids.hv1], 'Lớp HSK1-E05 Sáng');
  await setDeadline(gv, cls.id, g.set, '2026-11-05');
  // Precondition: hv1 on S05, "Xin chào" on Câu 1 saved, looking at Câu 2.
  const hv = await hvPage(browser, ids.hv1);
  const main = s05(hv);
  await hv.goto(S05(cls.id, g.set));
  await main.getByRole('button', { name: 'Bắt đầu làm' }).click();
  await choose(hv, 'Xin chào');
  await expect(saveStatus(hv)).toHaveText('Đã lưu');
  await goToQuestion(hv, 2);
  await expect(main.getByText('Câu 2/2', { exact: true })).toBeVisible();
  await hv.waitForTimeout(1200); // the move to Câu 2 is saved too

  // 1. GV: T04 → Nội dung → "05/11/2026" → "Xóa".
  await gv.goto(T04(cls.id, 'noi-dung'));
  await deadlineButton(gv).click();
  const pop = deadlinePopover(gv);
  await expect(
    pop.getByText(
      'Xóa hạn sẽ đóng bộ bài tập với học viên lớp này: ai chưa nộp sẽ thấy “Chưa mở” và không làm được; bài đã nộp và điểm được giữ.',
      { exact: true },
    ),
  ).toBeVisible();
  await shot(gv, 'TC052', 1);
  await pop.getByRole('button', { name: 'Xóa' }).click();
  await expect(pop).toBeHidden();
  await expect(deadlineButton(gv)).toHaveText('Đặt hạn');
  await expect(
    gv.getByText('Đã xóa hạn nộp. Bộ bài tập chuyển sang “Chưa mở” với học viên.', { exact: true }),
  ).toBeVisible();
  await shot(gv, 'TC052', '1b');

  // 2. ≥ 5 s later the HV (still on Câu 2) chooses "Cảm ơn".
  await hv.waitForTimeout(5000);
  await choose(hv, 'Cảm ơn');
  const refusal = main.getByRole('alert');
  await expect(refusal).toContainText('Bài tập chưa mở — giáo viên chưa đặt hạn nộp.');
  await expect(refusal).toContainText('Câu trả lời đã lưu của bạn được giữ lại.');
  await shot(hv, 'TC052', 2);

  // 3. S11 tab Bài tập: the row is disabled "Chưa mở".
  await openExerciseTab(hv, cls.id, g.les);
  const closed = hv.getByRole('group', { name: `${SET_TITLE} — Chưa mở` });
  await expect(closed).toHaveAttribute('aria-disabled', 'true');
  await expect(closed).toContainText('Chưa mở');
  await expect(closed).toContainText('Giáo viên chưa đặt hạn nộp');
  const url = hv.url();
  await closed.click({ force: true });
  await expect(hv).toHaveURL(url);
  await shot(hv, 'TC052', 3);

  // 4. S05 by its address.
  await hv.goto(S05(cls.id, g.set));
  await expect(main.getByText('Chưa mở', { exact: true })).toBeVisible();
  await expect(main.getByText('Giáo viên chưa đặt hạn nộp', { exact: true })).toBeVisible();
  await expect(main.getByRole('button', { name: 'Tiếp tục làm' })).toHaveCount(0);
  await expect(main.getByRole('radio')).toHaveCount(0);
  await shot(hv, 'TC052', 4);

  // 5. GV sets 05/11/2026 again.
  await deadlineButton(gv).click();
  await pickDay(pop, '2026-11-05');
  await pop.getByRole('button', { name: 'Áp dụng' }).click();
  await expect(deadlineButton(gv)).toHaveText('05/11/2026');
  await expect(
    gv.getByText('Đã đặt hạn nộp 23:59 05/11/2026. Nhắc học viên chưa làm lúc 08:00 ngày hạn.', {
      exact: true,
    }),
  ).toBeVisible();
  await shot(gv, 'TC052', 5);

  // 6. ≥ 5 s later: S11 → set → "Tiếp tục làm" → Câu 1.
  await hv.waitForTimeout(5000);
  await openExerciseTab(hv, cls.id, g.les);
  await expect(setRow(hv)).toContainText('Hạn nộp 05/11');
  await expect(setRow(hv)).toContainText('Đang làm');
  await setRow(hv).click();
  await main.getByRole('button', { name: 'Tiếp tục làm' }).click();
  await goToQuestion(hv, 1);
  await expect(hv.getByRole('radio', { name: /Xin chào$/ })).toBeChecked();
  await goToQuestion(hv, 2);
  await expect(hv.getByRole('radio', { name: /Cảm ơn$/ })).not.toBeChecked();
  await expect(hv.getByRole('radio', { name: /Xin lỗi$/ })).not.toBeChecked();
  await shot(hv, 'TC052', 6);
});
