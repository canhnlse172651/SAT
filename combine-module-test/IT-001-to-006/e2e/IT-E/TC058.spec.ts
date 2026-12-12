import { expect, test } from '@playwright/test';
import {
  SEED,
  api,
  clockTo,
  curriculum,
  gvPage,
  newClass,
  outbox,
  reloginGv,
  seedIds,
  setDeadline,
  useCleanup,
} from './helpers';

useCleanup();

test('TC058 [003:AC-24.1] [003:AC-24.5] [001:AC-17.5] [003:AC-22.4] HV thuộc 2 lớp có hạn cùng ngày 31/10 → 2 thư nhắc (mỗi lớp một thư); chạy lại lần xét gửi không sinh thư thứ 3', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  const ids = await seedIds(gv);
  const g = await curriculum(gv, 'E11');
  const am = await newClass(gv, g.cur, [ids.hv1], 'Lớp HSK1-E11 Sáng');
  const pm = await newClass(gv, g.cur, [ids.hv1], 'Lớp HSK1-E11 Chiều');
  await setDeadline(gv, am.id, g.set, '2026-10-31');
  await setDeadline(gv, pm.id, g.set, '2026-10-31');

  // 1. 31/10/2026 08:00:30, sweep.
  await clockTo(gv, '2026-10-31T08:00:30');
  await reloginGv(gv);
  await api(gv, 'POST', '/api/dev/classes/reminders/run', { reset: true });

  // 2. Two e-mails, one per class.
  const mails = await outbox(gv, SEED.hv1, 'deadline_reminder');
  expect(mails).toHaveLength(2);
  const subjects = mails.map((m) => m.subject).sort();
  expect(subjects).toEqual(
    [
      '[SAT] Hôm nay là hạn nộp bài tập – Lớp HSK1-E11 Chiều',
      '[SAT] Hôm nay là hạn nộp bài tập – Lớp HSK1-E11 Sáng',
    ].sort(),
  );
  for (const name of [am.name, pm.name]) {
    const m = mails.find((x) => x.subject.endsWith(name))!;
    expect(m.text).toContain(
      `Hôm nay (31/10/2026) là hạn nộp 1 bộ bài tập của lớp ${name} mà bạn chưa nộp:`,
    );
    expect(m.text.match(/^Làm bài ngay: /gm)).toHaveLength(1);
  }

  // 3. The sweep runs again: still two.
  await api(gv, 'POST', '/api/dev/classes/reminders/run', { reset: true });
  expect(await outbox(gv, SEED.hv1, 'deadline_reminder')).toHaveLength(2);
});
