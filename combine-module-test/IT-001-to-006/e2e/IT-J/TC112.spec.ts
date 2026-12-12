import { expect, test } from '@playwright/test';
import {
  B1,
  T11,
  T16,
  advanceClock,
  api,
  apiSubmitExam,
  apiSubmitSet,
  clockForwardTo,
  curriculum,
  examRow,
  expectRow,
  expectSummary,
  exam,
  gvAt,
  hvPage,
  itHooks,
  loginA01,
  myScore,
  rankingSeg,
  newClass,
  newCtx,
  newStudent,
  openRankingTab,
  openS09,
  relogin,
  resetClock,
  seeded,
  setDeadline,
  setRow,
  shot,
  tableRows,
  HV_VIEW,
} from './helpers';

itHooks();

test('TC112 [008:AC-1.8] [008:AC-1.9] [008:AC-2.5] [008:AC-2.8] [008:AC-5.7] [001:AC-7.1] [006:AC-13.3] HV "Đang gửi email" tại Hạn nộp và Giờ đóng bị tính 0 cho "Quá hạn" và "Không làm bài" (008 §7) — có thể lệch code 003/006', async ({
  browser,
}) => {
  const gv = await gvAt(browser, '2026-10-30 09:00');
  const ids = await seeded(gv);
  const ha = await newStudent(gv, 'Vũ Thu Hà', 'j.vu.thu.ha@sat.dev');
  const cur = await curriculum(gv, 'HSK1 Giao tiếp IT-J17', [{ name: B1.name, sets: B1.sets }]);
  const s1 = cur.set('Bộ 1 · Chào hỏi');
  const cls = await newClass(gv, 'Lớp HSK1-J17 Sáng', cur.cur, [ids.hv1, ha]);
  await setDeadline(gv, cls, s1.id, '2026-10-30');
  const hv1 = await hvPage(browser, ids.hv1);
  await apiSubmitSet(hv1, cls, s1, 'AAAA'); // 10/10
  const ex = await exam(gv, {
    name: 'Kiểm tra giữa kỳ HSK1 IT-J17',
    classIds: [cls],
    opensAt: '2026-10-30 23:00',
    dur: 45,
    closesAt: '2026-10-31 00:00',
  });
  await clockForwardTo(gv, '2026-10-30 23:00:30');
  await apiSubmitExam(hv1, ex, 'AABA'); // 8/10
  await clockForwardTo(gv, '2026-10-30 23:59:50');
  await relogin(gv, 'GV');
  await gv.goto(T11);
  await gv.getByLabel('Tìm học viên').fill('j.vu.thu.ha@sat.dev');
  const row = gv.getByRole('row').filter({ hasText: 'Vũ Thu Hà' });
  await expect(row).toContainText('Chưa kích hoạt');

  // 1. "Kích hoạt" on Vũ Thu Hà.
  await gv.getByRole('button', { name: 'Kích hoạt Vũ Thu Hà' }).click();
  const confirm = gv.getByRole('alertdialog');
  if (await confirm.isVisible({ timeout: 500 }).catch(() => false))
    await confirm.getByRole('button', { name: 'Kích hoạt' }).click();
  await expect(row).toContainText('Đang gửi email', { timeout: 1000 });
  // 2. While still "Đang gửi email": +25 s → 31/10/2026 00:00:15.
  await advanceClock(gv, 25_000);
  await shot(gv, 'TC112', 1);
  expect(
    (await api(gv, 'GET', `/api/students/${ha}`)).status,
    'still sending when the deadline and close passed',
  ).toBe('sending');

  // 3. "Đã kích hoạt" → T16 of class J17.
  await expect(row).toContainText('Đã kích hoạt', { timeout: 20_000 });
  await gv.goto(T16(ex.id, cls));
  const t16 = (name: string) =>
    gv.locator('[data-screen="T16"] tbody tr', {
      has: gv.locator('.strong', { hasText: new RegExp(`^${name}$`) }),
    });
  await shot(gv, 'TC112', 3);
  await expect(t16('Học viên Một')).toContainText('Đã nộp');
  await expect(t16('Học viên Một')).toContainText('80/100');
  await expect(t16('Vũ Thu Hà')).toContainText('Không làm bài · 0/100');

  // 4. T04 tab "Xếp hạng".
  await openRankingTab(gv, cls);
  await shot(gv, 'TC112', 4);
  const t = await tableRows(gv);
  expect(t.map((r) => [r.rank, r.name, r.avgEx, r.avgExam, r.score])).toEqual([
    ['1', 'Học viên Một', '100,0', '80,0', '86,0'],
    ['—', 'Vũ Thu Hà', '0,0', '0,0', '0,0'],
  ]);

  // 5. Password from the outbox, sign in at A01, S09 "Điểm của tôi".
  const mails = (await api(gv, 'GET', '/api/dev/outbox?to=j.vu.thu.ha@sat.dev&tag=activation'))
    .emails as { text: string }[];
  const pw = /Mật khẩu\W+([A-Za-z0-9]{10})/.exec(mails[0]!.text)?.[1];
  expect(pw, mails[0]!.text).toBeTruthy();
  const ctx = await newCtx(browser, HV_VIEW);
  const hp = await ctx.newPage();
  await hp.goto('/dang-nhap');
  await loginA01(hp, 'j.vu.thu.ha@sat.dev', pw!);
  await expect(hp).toHaveURL(/\/hv/);
  await openS09(hp, cls);
  await myScore(hp);
  await shot(hp, 'TC112', 5);
  await expectRow(setRow(hp, 'Bài 1 · 你好', 'Bộ 1 · Chào hỏi'), ['Quá hạn'], '0/100');
  await expectSummary(hp, { avgEx: '0,0', nEx: 1 });
  await expectRow(examRow(hp, ex.name), ['Không làm bài'], '0/100');
  await expectSummary(hp, { avgExam: '0,0', nExam: 1 });
  // AC-7.3's message lives on the S09 "Xếp hạng" segment (pinned "Vị trí của tôi").
  await rankingSeg(hp);
  await expect(
    hp.getByText('Bạn chưa có hạng. Hoàn thành bài tập để nhận điểm xếp hạng.', { exact: true }),
  ).toBeVisible();
  await resetClock(gv);
});
