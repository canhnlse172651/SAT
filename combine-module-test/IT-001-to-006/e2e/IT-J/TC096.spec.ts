import { expect, test } from '@playwright/test';
import {
  B1,
  B2,
  S02,
  advanceClock,
  boardRows,
  breakdown,
  clockTo,
  curriculum,
  doExamUI,
  doSetUI,
  exam,
  expectRow,
  expectSummary,
  examRow,
  gvPage,
  hvPage,
  itHooks,
  myScore,
  openRankingTab,
  openS09,
  pin,
  rankingSeg,
  s06Score,
  s08Score,
  seeded,
  serverNow,
  setDeadline,
  setRow,
  shot,
  tableRows,
  vnDateTime,
  newClass,
} from './helpers';

itHooks();

test('TC096 [008:AC-1.1] [008:AC-1.2] [008:AC-1.6] [008:AC-1.7] [008:AC-2.1] [008:AC-2.7] [008:AC-6.1] [008:AC-7.4] [008:AC-11.1] [008:AC-11.2] [008:AC-13.5] [008:AC-10.1] [005:AC-15.3] [005:AC-16.2] [006:AC-13.2] [006:AC-14.1] 2 bộ + 1 bài thi qua S05/S08 → 84,0 / 71,5 / 69,0 khớp S09 và T04', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  await clockTo(gv, '2026-10-30 09:00');
  const ids = await seeded(gv);
  const cur = await curriculum(gv, 'HSK1 Giao tiếp IT-J01', [B1, B2]);
  const s1 = cur.set('Bộ 1 · Chào hỏi');
  const s2 = cur.set('Bộ 2 · Cảm ơn');
  const cls = await newClass(gv, 'Lớp HSK1-J01 Sáng', cur.cur, [ids.hv1, ids.hv2, ids.hv3]);
  await setDeadline(gv, cls, s1.id, '2026-10-31');
  await setDeadline(gv, cls, s2.id, '2026-10-31');
  const ex = await exam(gv, {
    name: 'Kiểm tra giữa kỳ HSK1 IT-J01',
    classIds: [cls],
    opensAt: '2026-10-30 09:05',
    dur: 45,
    closesAt: '2026-10-30 10:00',
  });

  // 1. Clock 09:05 — exam open.
  await advanceClock(gv, 300_000);

  // 2–3. hv1 through S02 → S11 → S05.
  const hv1 = await hvPage(browser, ids.hv1);
  await hv1.goto(S02(cls));
  await doSetUI(hv1, cls, s1.lesson, s1, 'AABA');
  await expect(s06Score(hv1)).toHaveText('8 / 10 điểm (80%)');
  await expect(hv1.locator('[data-screen="S06"]')).not.toContainText('Nộp muộn');
  await shot(hv1, 'TC096', 1);
  await doSetUI(hv1, cls, s2.lesson, s2, 'ABBA');
  await expect(s06Score(hv1)).toHaveText('6 / 10 điểm (60%)');
  await expect(hv1.locator('[data-screen="S06"]')).not.toContainText('Nộp muộn');

  // 4. hv1 exam via S07 → S08.
  await doExamUI(hv1, ex, 'AAAB');
  await expect(s08Score(hv1)).toHaveText('90/100');
  await expect(hv1.locator('[data-screen="S08"]')).toContainText('9 / 10 điểm');
  await expect(hv1.locator('[data-screen="S08"]')).toContainText(
    'Bạn chỉ làm bài thi này một lần.',
  );
  await shot(hv1, 'TC096', 2);
  const hv1At = vnDateTime(await serverNow(hv1));

  // 5. hv2.
  const hv2 = await hvPage(browser, ids.hv2);
  await doSetUI(hv2, cls, s1.lesson, s1, 'AAAA');
  await doSetUI(hv2, cls, s2.lesson, s2, 'ABBB');
  await doExamUI(hv2, ex, 'AABB');
  const hv2At = vnDateTime(await serverNow(hv2));
  // 6. hv3.
  const hv3 = await hvPage(browser, ids.hv3);
  await doSetUI(hv3, cls, s1.lesson, s1, 'AAAB');
  await doExamUI(hv3, ex, 'ABBA');
  const hv3At = vnDateTime(await serverNow(hv3));

  // 7. hv1 S09 "Xếp hạng".
  await openS09(hv1, cls);
  await rankingSeg(hv1);
  const rows = await boardRows(hv1);
  expect(rows.map((r) => [r.rank, r.name, r.score, r.medal])).toEqual([
    ['1', 'Học viên Một', '84,0', 'Vàng'],
    ['2', 'Học viên Hai', '71,5', 'Bạc'],
    ['3', 'Học viên Ba', '69,0', 'Đồng'],
  ]);
  expect(rows[0]!.me).toBe(true);
  await expect(pin(hv1)).toContainText('Hạng 1/3');
  const board = hv1.locator('[data-screen="S09"]');
  await expect(board).not.toContainText('@sat.dev');
  await expect(board).not.toContainText('TB bài tập');
  await expect(board).not.toContainText('/100');
  await shot(hv1, 'TC096', 3);

  // 8. "Điểm của tôi".
  await myScore(hv1);
  await expectRow(
    setRow(hv1, 'Bài 1 · 你好', 'Bộ 1 · Chào hỏi'),
    ['Đã có điểm', '8/10 · 80%'],
    '80/100',
  );
  await expectRow(
    setRow(hv1, 'Bài 2 · 谢谢', 'Bộ 2 · Cảm ơn'),
    ['Đã có điểm', '6/10 · 60%'],
    '60/100',
  );
  await expectRow(
    examRow(hv1, 'Kiểm tra giữa kỳ HSK1 IT-J01'),
    ['Đóng 10:00 30/10/2026', 'Đã có điểm', '9/10 · 90%'],
    '90/100',
  );
  await expectSummary(hv1, {
    score: '84,0',
    rank: 'Hạng 1/3',
    avgEx: '70,0',
    nEx: 2,
    avgExam: '90,0',
    nExam: 1,
    submitted: '2/2',
    formula: '30% × 70,0 + 70% × 90,0 = 84,0',
  });
  await shot(hv1, 'TC096', 4);

  // 9. GV T04 tab "Xếp hạng".
  await openRankingTab(gv, cls);
  const t = await tableRows(gv);
  expect(t.map((r) => [r.rank, r.name, r.email, r.avgEx, r.avgExam, r.score])).toEqual([
    ['1', 'Học viên Một', 'hv1@sat.dev', '70,0', '90,0', '84,0'],
    ['2', 'Học viên Hai', 'hv2@sat.dev', '75,0', '70,0', '71,5'],
    ['3', 'Học viên Ba', 'hv3@sat.dev', '90,0', '60,0', '69,0'],
  ]);
  // "Cập nhật lần cuối" = time of each HV's last submission (read right after it; same minute or the one before).
  const near = (shown: string, at: string) => {
    const ms = (s: string) =>
      Date.parse(`${s.slice(6, 10)}-${s.slice(3, 5)}-${s.slice(0, 2)}T${s.slice(11, 16)}:00+07:00`);
    return ms(at) - ms(shown) >= 0 && ms(at) - ms(shown) <= 60_000;
  };
  expect(t[0]!.updated).toMatch(/^30\/10\/2026 \d\d:\d\d$/);
  expect(near(t[0]!.updated, hv1At), `${t[0]!.updated} vs ${hv1At}`).toBe(true);
  expect(near(t[1]!.updated, hv2At), `${t[1]!.updated} vs ${hv2At}`).toBe(true);
  expect(near(t[2]!.updated, hv3At), `${t[2]!.updated} vs ${hv3At}`).toBe(true);
  const d = await breakdown(gv, 'Học viên Một');
  await expect(d).toContainText('Bài tập · TB 70,0 (2 bộ được tính)');
  await expect(d).toContainText('Bài thi · TB 90,0 (1 bài thi được tính)');
  await shot(gv, 'TC096', 5);
});
