import { expect, test } from '@playwright/test';
import {
  B1,
  T11,
  T16,
  advanceClock,
  apiSubmitExam,
  apiSubmitSet,
  boardRows,
  clockForwardTo,
  curriculum,
  exam,
  gvA01,
  gvAt,
  hvPage,
  itHooks,
  newClass,
  newStudent,
  openRankingTab,
  openS09,
  pin,
  rankingSeg,
  refresh,
  relogin,
  resetClock,
  seeded,
  setDeadline,
  shot,
  tableRows,
  scenarioDay,
} from './helpers';

itHooks();

test('TC111 [008:AC-5.3] [008:AC-7.2] [008:AC-10.1] [001:AC-13.2] [001:AC-13.3] [006:AC-13.3] Xóa HV: HV có bài nộp bài thi bị chặn và vẫn trên bảng; HV chỉ có 0 quá hạn và "Không làm bài" xóa được → biến khỏi bảng, N 3 → 2', async ({
  browser,
}) => {
  // Scenario day D = next VN day after real now (30/10/2026 → D, 31/10/2026 → D+1, start 26/10 → D−4): see scenarioDay().
  const D = scenarioDay();
  const gv = await gvAt(browser, `${D.day(0)} 09:00`);
  const ids = await seeded(gv);
  const ha = await newStudent(gv, 'Lê Thu Hà', 'j.le.thu.ha@sat.dev', { activate: true });
  const cur = await curriculum(gv, 'HSK1 Giao tiếp IT-J16', [{ name: B1.name, sets: B1.sets }]);
  const s1 = cur.set('Bộ 1 · Chào hỏi');
  const cls = await newClass(gv, 'Lớp HSK1-J16 Sáng', cur.cur, [ids.hv1, ids.hv2, ha], D.day(-4));
  await setDeadline(gv, cls, s1.id, `${D.day(0)}`);
  const hv1 = await hvPage(browser, ids.hv1);
  const hv2 = await hvPage(browser, ids.hv2);
  await apiSubmitSet(hv1, cls, s1, 'AABA'); // 8
  const ex = await exam(gv, {
    name: 'Kiểm tra giữa kỳ HSK1 IT-J16',
    classIds: [cls],
    opensAt: `${D.day(0)} 09:05`,
    dur: 45,
    closesAt: `${D.day(0)} 10:00`,
  });
  await advanceClock(gv, 5 * 60_000);
  await apiSubmitExam(hv2, ex, 'ABBB'); // 5/10
  await clockForwardTo(gv, `${D.day(1)} 09:00`);
  await relogin(gv, 'GV');
  await gv.goto(T16(ex.id, cls));
  await expect(gv.locator('[data-screen="T16"] tbody tr', { hasText: 'Lê Thu Hà' })).toContainText(
    'Không làm bài',
  );

  // 1. hv1 S09 "Xếp hạng".
  await openS09(hv1, cls);
  await rankingSeg(hv1);
  expect((await boardRows(hv1)).map((r) => [r.rank, r.name, r.score, r.medal])).toEqual([
    ['1', 'Học viên Hai', '35,0', 'Vàng'],
    ['2', 'Học viên Một', '24,0', 'Bạc'],
  ]);
  await expect(pin(hv1)).toContainText('Hạng 2/3');
  await shot(hv1, 'TC111', 1);

  // 2. GV signs in again (A01), T11 "Xóa Học viên Hai".
  await gvA01(gv);
  await gv.goto(T11);
  await gv.getByLabel('Tìm học viên').fill('hv2@sat.dev');
  await gv.getByRole('button', { name: 'Xóa Học viên Hai' }).click();
  let dlg = gv.getByRole('alertdialog');
  if (
    await dlg
      .getByRole('button', { name: 'Xóa', exact: true })
      .isVisible({ timeout: 3000 })
      .catch(() => false)
  )
    await dlg.getByRole('button', { name: 'Xóa', exact: true }).click();
  dlg = gv.getByRole('alertdialog');
  await expect(dlg).toContainText(
    'Học viên đã có bài nộp nên không thể xóa để giữ kết quả học tập. Bạn có thể khóa tài khoản thay thế.',
  );
  await expect(dlg.getByRole('button', { name: 'Khóa tài khoản' })).toBeVisible();
  await shot(gv, 'TC111', 2);
  await dlg.getByRole('button', { name: 'Đóng' }).click();
  await expect(gv.getByRole('row').filter({ hasText: 'Học viên Hai' })).toBeVisible();

  // 3. "Xóa Lê Thu Hà".
  await gv.getByLabel('Tìm học viên').fill('j.le.thu.ha@sat.dev');
  await gv.getByRole('button', { name: 'Xóa Lê Thu Hà' }).click();
  await gv.getByRole('alertdialog').getByRole('button', { name: 'Xóa', exact: true }).click();
  await expect(gv.getByRole('row').filter({ hasText: 'Lê Thu Hà' })).toHaveCount(0);
  await shot(gv, 'TC111', 3);

  // 4. T04 tab "Xếp hạng"; hv1 "Làm mới".
  await openRankingTab(gv, cls);
  expect((await tableRows(gv)).map((r) => [r.rank, r.name, r.avgEx, r.avgExam, r.score])).toEqual([
    ['1', 'Học viên Hai', '0,0', '50,0', '35,0'],
    ['2', 'Học viên Một', '80,0', '0,0', '24,0'],
  ]);
  await shot(gv, 'TC111', 4);
  await refresh(hv1);
  await expect(pin(hv1)).toContainText('Hạng 2/2');
  await shot(hv1, 'TC111', 5);
  await resetClock(gv);
});
