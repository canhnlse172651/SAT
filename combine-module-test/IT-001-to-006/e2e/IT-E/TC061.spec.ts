import { expect, test } from '@playwright/test';
import {
  SEED,
  T04,
  T11,
  api,
  clockTo,
  curriculum,
  gvPage,
  newClass,
  newStudent,
  outbox,
  reloginGv,
  seedIds,
  setDeadline,
  shot,
  t11Row,
  useCleanup,
} from './helpers';

useCleanup();

test('TC061 [003:AC-26.1] [001:AC-18.2] [001:AC-18.3] [001:AC-11.1] [003:AC-8.1] Thư nhắc tới địa chỉ bị bounce không đổi trạng thái tài khoản HV ở T11 (vẫn "Đã kích hoạt"), HV khác vẫn nhận thư', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  const ids = await seedIds(gv);
  const g = await curriculum(gv, 'E14');
  const an = await newStudent(gv, 'Phạm An', 'e.pham.an@sat.dev');
  // GV "Sửa" the e-mail at T11 to an address that bounces; the account stays "Đã kích hoạt".
  await api(gv, 'PATCH', `/api/students/${an.id}`, {
    displayName: 'Phạm An',
    email: 'e.pham.an@bounce.invalid',
  });
  await expect
    .poll(async () => (await api(gv, 'GET', `/api/students/${an.id}`)).status)
    .toBe('active');
  const cls = await newClass(gv, g.cur, [ids.hv1, an.id], 'Lớp HSK1-E14 Sáng');
  await setDeadline(gv, cls.id, g.set, '2026-10-31');

  // 1. Sweep at 08:00:30 31/10.
  await clockTo(gv, '2026-10-31T08:00:30');
  await reloginGv(gv);
  await api(gv, 'POST', '/api/dev/classes/reminders/run', { reset: true });

  // 2. hv1 has its reminder.
  const m1 = await outbox(gv, SEED.hv1, 'deadline_reminder');
  expect(m1).toHaveLength(1);
  expect(m1[0].subject).toBe('[SAT] Hôm nay là hạn nộp bài tập – Lớp HSK1-E14 Sáng');

  // 3. 15 s later: T11 "Phạm An".
  await gv.waitForTimeout(15_000);
  await reloginGv(gv);
  await gv.goto(T11);
  const row = t11Row(gv, 'Phạm An');
  await expect(row).toContainText('Đã kích hoạt');
  await expect(row).not.toContainText(/thất bại|không nhận/i);
  await expect(gv.getByText('Có 1 học viên gửi email thất bại.')).toHaveCount(0);
  await shot(gv, 'TC061', 3);

  // 4. T04 tab Học viên.
  await gv.goto(T04(cls.id, 'hoc-vien'));
  const member = gv.getByRole('row', { name: /Phạm An/ });
  await expect(member).toContainText('Đã kích hoạt');
  await shot(gv, 'TC061', 4);
});
