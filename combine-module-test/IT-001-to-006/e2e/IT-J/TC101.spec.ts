import { expect, test } from '@playwright/test';
import {
  B1,
  S07,
  advanceClock,
  apiSubmitSet,
  boardRows,
  breakdown,
  clockForwardTo,
  curriculum,
  doExamUI,
  examCard,
  examRow,
  expectRow,
  expectSummary,
  exam,
  gvAt,
  hvPage,
  itHooks,
  myScore,
  newClass,
  openRankingTab,
  openS09,
  pin,
  rankingSeg,
  refresh,
  relogin,
  resetClock,
  s08Score,
  seeded,
  setDeadline,
  shot,
  tableRows,
  scenarioDay,
} from './helpers';

itHooks();

test('TC101 [008:AC-1.9] [008:AC-2.8] [008:AC-11.8] [008:AC-11.12] [008:AC-6.6] [006:AC-13.3] [006:AC-13.6] [006:AC-14.4] Bài thi chưa đóng chưa tính; Giờ đóng + 15 s → "Không làm bài" 0, TB bài thi 80,0 → 40,0, 86,0 → 58,0', async ({
  browser,
}) => {
  // Scenario day D = next VN day after real now (30/10/2026 → D, 31/10/2026 → D+1, start 26/10 → D−4): see scenarioDay().
  const D = scenarioDay();
  const gv = await gvAt(browser, `${D.day(0)} 09:00`);
  const ids = await seeded(gv);
  const cur = await curriculum(gv, 'HSK1 Giao tiếp IT-J06', [
    { name: 'Bài 1 · 你好', sets: [{ title: 'Bộ 1 · Chào hỏi' }] },
  ]);
  const s1 = cur.set('Bộ 1 · Chào hỏi');
  const cls = await newClass(gv, 'Lớp HSK1-J06 Sáng', cur.cur, [ids.hv1, ids.hv2], D.day(-4));
  await setDeadline(gv, cls, s1.id, `${D.day(1)}`);
  const hv1 = await hvPage(browser, ids.hv1);
  const hv2 = await hvPage(browser, ids.hv2);
  await apiSubmitSet(hv1, cls, s1, 'AAAA');
  await apiSubmitSet(hv2, cls, s1, 'AAAA');
  const mid = await exam(gv, {
    name: 'Kiểm tra giữa kỳ HSK1 IT-J06',
    classIds: [cls],
    opensAt: `${D.day(0)} 09:05`,
    dur: 45,
    closesAt: `${D.day(0)} 10:00`,
  });
  const fin = await exam(gv, {
    name: 'Kiểm tra cuối kỳ HSK1 IT-J06',
    classIds: [cls],
    opensAt: `${D.day(0)} 09:05`,
    dur: 45,
    closesAt: `${D.day(1)} 21:00`,
  });
  await advanceClock(gv, 5 * 60_000);

  // 1. hv1 giữa kỳ through S07 → S08.
  await doExamUI(hv1, mid, 'AAAB');
  await expect(s08Score(hv1)).toHaveText('90/100');
  await shot(hv1, 'TC101', 1);
  // 2. hv2 cuối kỳ.
  await doExamUI(hv2, fin, 'AABA');
  await expect(s08Score(hv2)).toHaveText('80/100');
  await shot(hv2, 'TC101', 2);

  // 3. hv2 S09 "Điểm của tôi".
  await openS09(hv2, cls);
  await myScore(hv2);
  const midRow = examRow(hv2, 'Kiểm tra giữa kỳ HSK1 IT-J06');
  await expectRow(midRow, [`Đóng 10:00 ${D.dmy(0)}`, 'Chưa thi']);
  await expect(midRow).toHaveAttribute('aria-disabled', 'true');
  await expectRow(
    examRow(hv2, 'Kiểm tra cuối kỳ HSK1 IT-J06'),
    [`Đóng 21:00 ${D.dmy(1)}`, 'Đã có điểm', '8/10 · 80%'],
    '80/100',
  );
  await expectSummary(hv2, {
    avgExam: '80,0',
    nExam: 1,
    formula: '30% × 100,0 + 70% × 80,0 = 86,0',
  });
  await shot(hv2, 'TC101', 3);

  // 4. Close + 15 s.
  await clockForwardTo(hv2, `${D.day(0)} 10:00:15`);

  // 5. "Làm mới", then "Xếp hạng".
  await refresh(hv2);
  await expectRow(examRow(hv2, 'Kiểm tra giữa kỳ HSK1 IT-J06'), ['Không làm bài'], '0/100');
  await expectSummary(hv2, {
    avgExam: '40,0',
    nExam: 2,
    formula: '30% × 100,0 + 70% × 40,0 = 58,0',
  });
  await shot(hv2, 'TC101', 5);
  await rankingSeg(hv2);
  expect((await boardRows(hv2)).map((r) => [r.rank, r.name, r.score])).toEqual([
    ['1', 'Học viên Một', '93,0'],
    ['2', 'Học viên Hai', '58,0'],
  ]);
  await expect(pin(hv2)).toContainText('Hạng 2/2');

  // 6. S07 "Xem kết quả" of giữa kỳ.
  await hv2.goto(S07);
  await examCard(hv2, 'Kiểm tra giữa kỳ HSK1 IT-J06')
    .getByRole('button', { name: 'Xem kết quả' })
    .click();
  const s08 = hv2.locator('[data-screen="S08"]');
  await expect(s08).toContainText('Bạn đã không làm bài thi này.');
  await expect(s08).toContainText('0/100');
  await expect(hv2.locator('.ex-review__rows')).toHaveCount(0);
  await expect(hv2.getByRole('radio')).toHaveCount(0);
  await shot(hv2, 'TC101', 6);

  // 7. GV T04 (session renewed by the dev sign-in: the clock moved > 8 h from real time).
  await relogin(gv, 'GV');
  await openRankingTab(gv, cls);
  const t = await tableRows(gv);
  const r2 = t.find((r) => r.name === 'Học viên Hai')!;
  expect([r2.avgEx, r2.avgExam, r2.score, r2.updated]).toEqual([
    '100,0',
    '40,0',
    '58,0',
    `${D.dmy(0)} 10:00`,
  ]);
  const d = await breakdown(gv, 'Học viên Hai');
  await expect(d).toContainText('Bài thi · TB 40,0 (2 bài thi được tính)');
  const row = d.locator('tbody tr', { hasText: 'Kiểm tra giữa kỳ HSK1 IT-J06' });
  await expect(row).toContainText('Không làm bài');
  await expect(row.locator('td').last()).toHaveText('0/100');
  await shot(gv, 'TC101', 7);

  // 8.
  await resetClock(gv);
});
