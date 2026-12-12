import { expect, test } from '@playwright/test';
import {
  B1,
  T04,
  T22,
  advanceClock,
  api,
  apiSubmitExam,
  breakdown,
  curriculum,
  examRow,
  expectSummary,
  exam,
  gvAt,
  hiddenLine,
  hvPage,
  itHooks,
  myScore,
  newClass,
  openRankingTab,
  openS09,
  resetClock,
  seeded,
  shot,
  tableRows,
} from './helpers';

itHooks();

test('TC109 [008:AC-4.9] [008:AC-11.10] [008:AC-5.2] [006:AC-5.4] [006:AC-5.5] [003:AC-8.5] [003:AC-8.6] Gỡ lớp khỏi bài thi: bị chặn khi thành viên đã thi; gỡ HV → bỏ lớp → thêm HV lại thì kết quả 90 vẫn tính dưới "Bài thi đã gỡ" — có thể lệch code', async ({
  browser,
}) => {
  const gv = await gvAt(browser, '2026-10-30 09:00');
  const ids = await seeded(gv);
  const cur = await curriculum(gv, 'HSK1 Giao tiếp IT-J14', [{ name: B1.name, sets: B1.sets }]);
  const sang = await newClass(gv, 'Lớp HSK1-J14 Sáng', cur.cur, [ids.hv1, ids.hv2]);
  const chieu = await newClass(gv, 'Lớp HSK1-J14 Chiều', cur.cur, [ids.hv3]);
  const ex = await exam(gv, {
    name: 'Kiểm tra giữa kỳ HSK1 IT-J14',
    classIds: [sang, chieu],
    opensAt: '2026-10-30 09:05',
    dur: 45,
    closesAt: '2026-10-30 21:00',
  });
  await advanceClock(gv, 5 * 60_000);
  const hv1 = await hvPage(browser, ids.hv1);
  const hv2 = await hvPage(browser, ids.hv2);
  await apiSubmitExam(hv1, ex, 'AAAB'); // 9/10
  await openS09(hv1, sang);
  await myScore(hv1);
  await expectSummary(hv1, { score: '63,0' });

  // 1. T22: drop Sáng → refused.
  await gv.goto(T22(ex.id));
  await gv.getByRole('button', { name: 'Bỏ lớp Lớp HSK1-J14 Sáng' }).click();
  await gv.getByRole('button', { name: 'Lưu thay đổi' }).click();
  await expect(
    gv.getByText('Không thể bỏ lớp Lớp HSK1-J14 Sáng vì đã có học viên của lớp làm bài thi này.'),
  ).toBeVisible();
  expect((await api(gv, 'GET', `/api/exams/${ex.id}`)).classIds).toContain(sang);
  await shot(gv, 'TC109', 1);

  // 2. T04 Sáng tab "Học viên": "Gỡ khỏi lớp: Học viên Một".
  await gv.goto(T04(sang, 'hoc-vien'));
  await gv.getByRole('button', { name: 'Gỡ khỏi lớp: Học viên Một' }).click();
  await expect(
    gv.getByText(
      'Gỡ Học viên Một khỏi lớp Lớp HSK1-J14 Sáng? Học viên sẽ không còn thấy lớp này.',
      { exact: true },
    ),
  ).toBeVisible();
  await gv.getByRole('alertdialog').getByRole('button', { name: 'Gỡ khỏi lớp' }).click();
  await expect(gv.getByRole('tabpanel').getByText('Sĩ số 1/100', { exact: true })).toBeVisible();
  await shot(gv, 'TC109', 2);

  // 3. T22 again: drop Sáng → saved.
  await gv.goto(T22(ex.id));
  await gv.getByRole('button', { name: 'Bỏ lớp Lớp HSK1-J14 Sáng' }).click();
  await gv.getByRole('button', { name: 'Lưu thay đổi' }).click();
  await gv.waitForTimeout(1500);
  await shot(gv, 'TC109', 3);
  // No refusal may show: the class has no current member with an attempt (006 AC-5.5, AC-4.2 "lớp được giao" stays editable).
  await expect(gv.getByRole('alert').filter({ hasText: /khóa|Không thể/ })).toHaveCount(0);
  await expect
    .poll(async () => (await api(gv, 'GET', `/api/exams/${ex.id}`)).classIds)
    .toEqual([chieu]);
  await expect(gv.getByRole('button', { name: 'Bỏ lớp Lớp HSK1-J14 Sáng' })).toHaveCount(0);
  await expect(gv.getByRole('button', { name: 'Bỏ lớp Lớp HSK1-J14 Chiều' })).toBeVisible();

  // 4. T04 Sáng "Thêm học viên" → Học viên Một → "Thêm (1)".
  await gv.goto(T04(sang, 'hoc-vien'));
  await gv.getByRole('tabpanel').getByRole('button', { name: 'Thêm học viên' }).click();
  const add = gv.getByRole('dialog', { name: 'Thêm học viên' });
  await add
    .getByRole('group', { name: 'Học viên trong workspace' })
    .getByRole('checkbox', { name: 'Học viên Một' })
    .check();
  await add.getByRole('button', { name: 'Thêm (1)' }).click();
  await expect(
    gv.getByRole('tabpanel').getByRole('row').filter({ hasText: 'Học viên Một' }),
  ).toBeVisible();
  await shot(gv, 'TC109', 4);

  // 5. hv1 S09 Sáng "Điểm của tôi" (008 AC-4.9).
  await openS09(hv1, sang);
  await myScore(hv1);
  await shot(hv1, 'TC109', 5);
  await expect(hv1.getByText('Lớp chưa có bài thi nào.', { exact: true })).toBeVisible();
  await expect(hiddenLine(hv1).filter({ hasText: 'Bài thi đã gỡ' })).toHaveText(
    'Bài thi đã gỡ: 1 bài thi · 90 điểm',
  );
  await expectSummary(hv1, { avgExam: '90,0', nExam: 1, score: '63,0', rank: 'Hạng 1/2' });

  // 6. hv2.
  await openS09(hv2, sang);
  await myScore(hv2);
  await expect(examRow(hv2, ex.name)).toHaveCount(0);
  await expectSummary(hv2, { avgExam: '0,0', nExam: 0, rank: 'Chưa có hạng' });
  await shot(hv2, 'TC109', 6);

  // 7. T04 tab "Xếp hạng", breakdown of Học viên Một.
  await openRankingTab(gv, sang);
  const mot = (await tableRows(gv)).find((r) => r.name === 'Học viên Một')!;
  await shot(gv, 'TC109', 7);
  expect([mot.rank, mot.avgEx, mot.avgExam, mot.score]).toEqual(['1', '0,0', '90,0', '63,0']);
  const d = await breakdown(gv, 'Học viên Một');
  const r = d.locator('tbody tr', { hasText: ex.name });
  await expect(r).toContainText('Đã gỡ khỏi lớp');
  await expect(r.locator('td').last()).toHaveText('90/100');
  await resetClock(gv);
});
