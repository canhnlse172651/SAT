import { expect, test } from '@playwright/test';
import {
  S08R,
  T10,
  T16,
  advanceClock,
  apiSubmitExam,
  apiSubmitSet,
  breakdown,
  clockForwardTo,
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
  setDeadline,
  shot,
  tableRows,
  scenarioDay,
} from './helpers';

itHooks();

test('TC108 [008:AC-4.9] [008:AC-11.10] [008:AC-10.2] [006:AC-6.3] [006:AC-13.5] [006:AC-16.2] Lưu trữ bài thi đã đóng (T10) → HV đã thi giữ 90 điểm trong "Bài thi đã gỡ", "Không làm bài" 0 của HV khác bị bỏ', async ({
  browser,
}) => {
  // Scenario day D = next VN day after real now (30/10/2026 → D, 31/10/2026 → D+1, start 26/10 → D−4): see scenarioDay().
  const D = scenarioDay();
  const gv = await gvAt(browser, `${D.day(0)} 09:00`);
  const ids = await seeded(gv);
  const cur = await curriculum(gv, 'HSK1 Giao tiếp IT-J13', [
    { name: 'Bài 1 · 你好', sets: [{ title: 'Bộ 1 · Chào hỏi' }] },
  ]);
  const s1 = cur.set('Bộ 1 · Chào hỏi');
  const cls = await newClass(gv, 'Lớp HSK1-J13 Sáng', cur.cur, [ids.hv1, ids.hv2], D.day(-4));
  await setDeadline(gv, cls, s1.id, `${D.day(1)}`);
  const hv1 = await hvPage(browser, ids.hv1);
  const hv2 = await hvPage(browser, ids.hv2);
  await apiSubmitSet(hv1, cls, s1, 'AABA'); // 8
  await apiSubmitSet(hv2, cls, s1, 'AAAA'); // 10
  const ex = await exam(gv, {
    name: 'Kiểm tra giữa kỳ HSK1 IT-J13',
    classIds: [cls],
    opensAt: `${D.day(0)} 09:05`,
    dur: 45,
    closesAt: `${D.day(0)} 10:00`,
  });
  await advanceClock(gv, 5 * 60_000);
  await apiSubmitExam(hv1, ex, 'AAAB'); // 9/10
  await clockForwardTo(gv, `${D.day(0)} 10:00:15`);
  await gv.goto(T16(ex.id, cls));
  await expect(
    gv.locator('[data-screen="T16"] tbody tr', { hasText: 'Học viên Hai' }),
  ).toContainText('Không làm bài');
  // Precondition check (hv2 30,0 with "1 bài thi được tính").
  await openS09(hv2, cls);
  await myScore(hv2);
  await expectSummary(hv2, { avgExam: '0,0', nExam: 1, score: '30,0' });

  // 1. T10: "Lưu trữ" on the exam.
  await gv.goto(T10);
  await gv.getByRole('button', { name: `Thao tác khác · ${ex.name}` }).click();
  await gv.getByRole('menuitem', { name: 'Lưu trữ' }).click();
  await expect(gv.getByText(`Đã lưu trữ “${ex.name}”.`, { exact: true })).toBeVisible();
  await expect(gv.getByRole('link', { name: ex.name, exact: true })).toHaveCount(0);
  await shot(gv, 'TC108', 1);

  // 2. hv1 S09 "Điểm của tôi".
  await openS09(hv1, cls);
  await myScore(hv1);
  await expect(hv1.getByText('Lớp chưa có bài thi nào.', { exact: true })).toBeVisible();
  const gone = hiddenLine(hv1).filter({ hasText: 'Bài thi đã gỡ' });
  await expect(gone).toHaveText('Bài thi đã gỡ: 1 bài thi · 90 điểm');
  await expect(gone.locator('a, button')).toHaveCount(0);
  await expectSummary(hv1, { avgExam: '90,0', nExam: 1, score: '87,0' });
  await shot(hv1, 'TC108', 2);

  // 3. The S08 result link directly.
  await hv1.goto(S08R(ex.id));
  await expect(
    hv1.getByText('Không tìm thấy nội dung bạn yêu cầu.', { exact: true }),
  ).toBeVisible();
  await shot(hv1, 'TC108', 3);

  // 4. hv2.
  await openS09(hv2, cls);
  await myScore(hv2);
  await expect(examRow(hv2, ex.name)).toHaveCount(0);
  await expect(hiddenLine(hv2).filter({ hasText: 'Bài thi đã gỡ' })).toHaveCount(0);
  await expectSummary(hv2, { avgExam: '0,0', nExam: 0, score: '30,0' });
  await shot(hv2, 'TC108', 4);

  // 5. T04 breakdown of Học viên Một.
  await openRankingTab(gv, cls);
  const mot = (await tableRows(gv)).find((r) => r.name === 'Học viên Một')!;
  expect([mot.avgEx, mot.avgExam, mot.score]).toEqual(['80,0', '90,0', '87,0']);
  const d = await breakdown(gv, 'Học viên Một');
  const r = d.locator('tbody tr', { hasText: ex.name });
  await expect(r).toContainText('Đã gỡ khỏi lớp');
  await expect(r.locator('td').last()).toHaveText('90/100');
  await shot(gv, 'TC108', 5);
  await resetClock(gv);
});
