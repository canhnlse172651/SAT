import { expect, test } from '@playwright/test';
import {
  S05,
  SEED,
  T04,
  api,
  buttonPath,
  clockTo,
  curriculum,
  deadlineButton,
  deadlinePopover,
  gvPage,
  hvPage,
  newClass,
  outbox,
  reloginGv,
  s05,
  seedIds,
  setDeadline,
  shot,
  useCleanup,
} from './helpers';

useCleanup();

test('TC060 [003:AC-25.4] [005:AC-23.8] [003:AC-24.3] [005:AC-23.11] Thư nhắc đã gửi rồi GV xóa hạn → link "Làm bài ngay" mở S05 hiển thị bộ "Chưa mở", không có thư đính chính', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  const ids = await seedIds(gv);
  const g = await curriculum(gv, 'E13');
  const cls = await newClass(gv, g.cur, [ids.hv1], 'Lớp HSK1-E13 Sáng');
  await setDeadline(gv, cls.id, g.set, '2026-10-31');
  const hv = await hvPage(browser, ids.hv1);

  // 1. Sweep at 08:00:30 31/10.
  await clockTo(gv, '2026-10-31T08:00:30');
  await reloginGv(gv);
  await api(gv, 'POST', '/api/dev/classes/reminders/run', { reset: true });
  const mails = await outbox(gv, SEED.hv1, 'deadline_reminder');
  expect(mails).toHaveLength(1);
  expect(mails[0].subject).toBe('[SAT] Hôm nay là hạn nộp bài tập – Lớp HSK1-E13 Sáng');

  // 2. GV removes the deadline at T04.
  await gv.goto(T04(cls.id, 'noi-dung'));
  await expect(deadlineButton(gv)).toHaveText('31/10/2026');
  await deadlineButton(gv).click();
  await deadlinePopover(gv).getByRole('button', { name: 'Xóa' }).click();
  await expect(deadlineButton(gv)).toHaveText('Đặt hạn');
  await expect(
    gv.getByText('Đã xóa hạn nộp. Bộ bài tập chuyển sang “Chưa mở” với học viên.', { exact: true }),
  ).toBeVisible();
  await shot(gv, 'TC060', 2);

  // 3. ≥ 5 s later the HV opens "Làm bài ngay".
  await hv.waitForTimeout(5000);
  await hv.goto(buttonPath(mails[0]));
  await expect(hv).toHaveURL(new RegExp(`${S05(cls.id, g.set)}$`));
  const main = s05(hv);
  await expect(main.getByText('Chưa mở', { exact: true })).toBeVisible();
  await expect(main.getByText('Giáo viên chưa đặt hạn nộp', { exact: true })).toBeVisible();
  await expect(main.getByRole('button', { name: 'Bắt đầu làm' })).toHaveCount(0);
  await expect(main.getByText(/Hạn nộp \d|Hạn hôm nay/)).toHaveCount(0);
  await expect(main.getByRole('radio')).toHaveCount(0);
  await shot(hv, 'TC060', 3);

  // 4. Still one e-mail.
  expect(await outbox(gv, SEED.hv1, 'deadline_reminder')).toHaveLength(1);
});
