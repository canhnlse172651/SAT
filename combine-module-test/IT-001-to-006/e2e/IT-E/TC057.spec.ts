import { expect, test } from '@playwright/test';
import {
  SEED,
  T11,
  api,
  clockTo,
  curriculum,
  gvPage,
  hvPage,
  newClass,
  newStudent,
  outbox,
  reloginGv,
  seedIds,
  setDeadline,
  shot,
  submitSet,
  t11Row,
  useCleanup,
} from './helpers';

useCleanup();

test('TC057 [003:AC-24.1] [003:AC-24.2] [003:AC-25.1] [001:AC-17.5] [001:AC-12.2] Email nhắc 08:00 ngày hạn: chỉ HV Đã kích hoạt chưa nộp nhận đúng 1 thư (tiêu đề có tên lớp); HV đã nộp, Đã khóa, Chưa kích hoạt không nhận', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  const ids = await seedIds(gv);
  const g = await curriculum(gv, 'E10');
  const ha = await newStudent(gv, 'Lê Thu Hà', 'e.le.thu.ha@sat.dev');
  const minh = await newStudent(gv, 'Trần Minh', 'e.tran.minh@sat.dev', { activate: false });
  const cls = await newClass(gv, g.cur, [ids.hv1, ids.hv2, ha.id, minh.id], 'Lớp HSK1-E10 Sáng');
  await setDeadline(gv, cls.id, g.set, '2026-10-31');
  await submitSet(await hvPage(browser, ids.hv2), cls.id, g.set, g.content, ['Xin chào', 'Cảm ơn']);

  // 1. T11: lock Lê Thu Hà.
  await gv.goto(T11);
  await gv.getByRole('button', { name: 'Khóa tài khoản Lê Thu Hà' }).click();
  await gv.getByRole('alertdialog').getByRole('button', { name: 'Khóa tài khoản' }).click();
  await expect(t11Row(gv, 'Lê Thu Hà')).toContainText('Đã khóa');
  await shot(gv, 'TC057', 1);

  // 2. 31/10/2026 08:00:30, the 08:00 sweep.
  await clockTo(gv, '2026-10-31T08:00:30');
  await reloginGv(gv);
  const run = await api(gv, 'POST', '/api/dev/classes/reminders/run', { reset: true });
  expect(run).toBeTruthy();

  // 3. hv1: exactly one reminder.
  const m1 = await outbox(gv, SEED.hv1, 'deadline_reminder');
  expect(m1).toHaveLength(1);
  const m = m1[0];
  expect(m.fromName).toBe('SAT');
  expect(m.subject).toBe('[SAT] Hôm nay là hạn nộp bài tập – Lớp HSK1-E10 Sáng');
  for (const line of [
    'Chào Học viên Một,',
    'Hôm nay (31/10/2026) là hạn nộp 1 bộ bài tập của lớp Lớp HSK1-E10 Sáng mà bạn chưa nộp:',
    '- Bộ 1 · Chào hỏi',
    'Bài 1 · 你好 · Hạn nộp 23:59 31/10/2026',
    'Làm bài ngay: ',
  ])
    expect(m.text).toContain(line);
  expect(m.text.trim().split('\n').pop()).toBe('Đây là thư tự động, vui lòng không trả lời.');
  const page = gv.context().pages()[0]!;
  await page.setContent(m.html);
  await shot(page, 'TC057', 3);

  // 4. hv2 (submitted): none.
  expect(await outbox(gv, SEED.hv2, 'deadline_reminder')).toHaveLength(0);
  // 5. Lê Thu Hà (Đã khóa), Trần Minh (Chưa kích hoạt): none.
  expect(await outbox(gv, ha.email, 'deadline_reminder')).toHaveLength(0);
  expect(await outbox(gv, minh.email, 'deadline_reminder')).toHaveLength(0);
});
