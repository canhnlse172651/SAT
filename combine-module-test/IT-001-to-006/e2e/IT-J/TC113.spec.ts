import { expect, test } from '@playwright/test';
import {
  B1,
  S02,
  T04,
  advanceClock,
  apiSubmitExam,
  apiSubmitSet,
  boardRows,
  clockForwardTo,
  curriculum,
  doSetUI,
  examRow,
  expectRow,
  expectSummary,
  exam,
  gvA01,
  gvAt,
  hvPage,
  itHooks,
  myScore,
  newClass,
  openS09,
  pin,
  rankingSeg,
  refresh,
  resetClock,
  s06Score,
  seeded,
  setDeadline,
  setRow,
  shot,
  scenarioDay,
} from './helpers';

itHooks();

test('TC113 [008:AC-5.6] [008:AC-11.8] [008:AC-1.8] [008:AC-2.6] [003:AC-8.3] [006:AC-13.3] [005:AC-23.1] HV thêm vào lớp sau Hạn nộp và Giờ đóng: không bị 0, bài thi đã đóng không liệt kê; nộp muộn qua S05 được tính đủ', async ({
  browser,
}) => {
  // Scenario day D = next VN day after real now (30/10/2026 → D, 31/10/2026 → D+1, start 26/10 → D−4): see scenarioDay().
  const D = scenarioDay();
  const gv = await gvAt(browser, `${D.day(0)} 09:00`);
  const ids = await seeded(gv);
  const cur = await curriculum(gv, 'HSK1 Giao tiếp IT-J18', [{ name: B1.name, sets: B1.sets }]);
  const s1 = cur.set('Bộ 1 · Chào hỏi');
  const cls = await newClass(gv, 'Lớp HSK1-J18 Sáng', cur.cur, [ids.hv1, ids.hv2], D.day(-4));
  await setDeadline(gv, cls, s1.id, `${D.day(0)}`);
  const hv1 = await hvPage(browser, ids.hv1);
  await apiSubmitSet(hv1, cls, s1, 'AAAB'); // 9
  const ex = await exam(gv, {
    name: 'Kiểm tra giữa kỳ HSK1 IT-J18',
    classIds: [cls],
    opensAt: `${D.day(0)} 09:05`,
    dur: 45,
    closesAt: `${D.day(0)} 10:00`,
  });
  await advanceClock(gv, 5 * 60_000);
  await apiSubmitExam(hv1, ex, 'AABA'); // 8/10
  await clockForwardTo(gv, `${D.day(1)} 09:00`);

  // 1. GV signs in again, T04 tab "Học viên" → "Thêm học viên" → Học viên Ba → "Thêm (1)".
  await gvA01(gv);
  await gv.goto(T04(cls, 'hoc-vien'));
  await gv.getByRole('tabpanel').getByRole('button', { name: 'Thêm học viên' }).click();
  const add = gv.getByRole('dialog', { name: 'Thêm học viên' });
  await add
    .getByRole('group', { name: 'Học viên trong workspace' })
    .getByRole('checkbox', { name: 'Học viên Ba' })
    .check();
  await add.getByRole('button', { name: 'Thêm (1)' }).click();
  await expect(
    gv.getByRole('tabpanel').getByRole('row').filter({ hasText: 'Học viên Ba' }),
  ).toContainText(`${D.dmy(1)}`);
  await shot(gv, 'TC113', 1);

  // 2. hv3 S09 "Điểm của tôi".
  const hv3 = await hvPage(browser, ids.hv3);
  await openS09(hv3, cls);
  await myScore(hv3);
  await expectRow(
    setRow(hv3, 'Bài 1 · 你好', 'Bộ 1 · Chào hỏi'),
    ['Chưa làm', `Hạn nộp ${D.dmy(0)}`],
    '—',
  );
  await expect(hv3.getByText('Lớp chưa có bài thi nào.', { exact: true })).toBeVisible();
  await expect(examRow(hv3, ex.name)).toHaveCount(0);
  await expectSummary(hv3, { score: '0,0' });
  await shot(hv3, 'TC113', 2);
  await rankingSeg(hv3);
  await expect(
    hv3.getByText('Bạn chưa có hạng. Hoàn thành bài tập để nhận điểm xếp hạng.', { exact: true }),
  ).toBeVisible();

  // 3. hv2.
  const hv2 = await hvPage(browser, ids.hv2);
  await openS09(hv2, cls);
  await myScore(hv2);
  await expectRow(setRow(hv2, 'Bài 1 · 你好', 'Bộ 1 · Chào hỏi'), ['Quá hạn'], '0/100');
  await expectRow(examRow(hv2, ex.name), ['Không làm bài'], '0/100');
  await expectSummary(hv2, { score: '0,0', rank: 'Chưa có hạng' });
  await shot(hv2, 'TC113', 3);

  // 4. hv3 through S02 → S11 → S05: A, A, B, A → 8/10, late.
  await hv3.goto(S02(cls));
  await doSetUI(hv3, cls, s1.lesson, s1, 'AABA');
  await expect(s06Score(hv3)).toHaveText('8 / 10 điểm (80%)');
  await expect(hv3.locator('[data-screen="S06"]')).toContainText('Nộp muộn');
  await shot(hv3, 'TC113', 4);

  // 5. "Làm mới" on "Điểm của tôi", then "Xếp hạng".
  await openS09(hv3, cls);
  await myScore(hv3);
  await refresh(hv3);
  await expectRow(
    setRow(hv3, 'Bài 1 · 你好', 'Bộ 1 · Chào hỏi'),
    ['Đã có điểm', 'Nộp muộn', '8/10 · 80%'],
    '80/100',
  );
  await expectSummary(hv3, { avgEx: '80,0', nEx: 1, avgExam: '0,0', nExam: 0, score: '24,0' });
  await rankingSeg(hv3);
  expect((await boardRows(hv3)).map((r) => [r.rank, r.name, r.score])).toEqual([
    ['1', 'Học viên Một', '83,0'],
    ['2', 'Học viên Ba', '24,0'],
  ]);
  await expect(pin(hv3)).toContainText('Hạng 2/3');
  await shot(hv3, 'TC113', 5);
  await resetClock(gv);
});
