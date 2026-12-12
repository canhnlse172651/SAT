import { expect, test } from '@playwright/test';
import {
  B1,
  B2,
  T04,
  apiSubmitSet,
  boardRows,
  clockForwardTo,
  curriculum,
  doSetUI,
  expectRow,
  expectSummary,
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
} from './helpers';

itHooks();

test('TC120 [008:AC-5.1] [008:AC-5.2] [008:AC-5.6] [003:AC-8.5] [003:AC-8.6] [003:AC-8.3] HV bị gỡ trước Hạn nộp, hạn qua khi ở ngoài, được thêm lại: bài nộp cũ trở lại, bộ hết hạn lúc vắng không bị 0, nộp muộn được tính', async ({
  browser,
}) => {
  const gv = await gvAt(browser, '2026-10-30 09:00');
  const ids = await seeded(gv);
  const cur = await curriculum(gv, 'HSK1 Giao tiếp IT-J25', [B1, B2]);
  const s1 = cur.set('Bộ 1 · Chào hỏi');
  const s2 = cur.set('Bộ 2 · Cảm ơn');
  const cls = await newClass(gv, 'Lớp HSK1-J25 Sáng', cur.cur, [ids.hv1, ids.hv2]);
  await setDeadline(gv, cls, s1.id, '2026-10-30');
  await setDeadline(gv, cls, s2.id, '2026-10-30');
  const hv1 = await hvPage(browser, ids.hv1);
  const hv2 = await hvPage(browser, ids.hv2);
  await apiSubmitSet(hv1, cls, s1, 'AAAB'); // 9
  await apiSubmitSet(hv1, cls, s2, 'AAAA'); // 10 → 28,5
  await apiSubmitSet(hv2, cls, s1, 'AABA'); // 8
  await clockForwardTo(gv, '2026-10-30 10:00');

  // 1. T04 tab "Học viên": "Gỡ khỏi lớp: Học viên Hai".
  await gv.goto(T04(cls, 'hoc-vien'));
  await gv.getByRole('button', { name: 'Gỡ khỏi lớp: Học viên Hai' }).click();
  await expect(
    gv.getByText(
      'Gỡ Học viên Hai khỏi lớp Lớp HSK1-J25 Sáng? Học viên sẽ không còn thấy lớp này.',
      { exact: true },
    ),
  ).toBeVisible();
  await gv.getByRole('alertdialog').getByRole('button', { name: 'Gỡ khỏi lớp' }).click();
  await expect(gv.getByRole('tabpanel').getByText('Sĩ số 1/100', { exact: true })).toBeVisible();
  await shot(gv, 'TC120', 1);

  // 2. hv1 S09 "Xếp hạng".
  await openS09(hv1, cls);
  await rankingSeg(hv1);
  expect((await boardRows(hv1)).map((r) => [r.rank, r.name, r.score])).toEqual([
    ['1', 'Học viên Một', '28,5'],
  ]);
  await expect(pin(hv1)).toContainText('Hạng 1/1');
  await shot(hv1, 'TC120', 2);

  // 3. Clock → 31/10/2026 09:00.
  await clockForwardTo(hv1, '2026-10-31 09:00');

  // 4. GV signs in again; "Thêm học viên" → Học viên Hai → "Thêm (1)".
  await gvA01(gv);
  await gv.goto(T04(cls, 'hoc-vien'));
  await gv.getByRole('tabpanel').getByRole('button', { name: 'Thêm học viên' }).click();
  const add = gv.getByRole('dialog', { name: 'Thêm học viên' });
  await add
    .getByRole('group', { name: 'Học viên trong workspace' })
    .getByRole('checkbox', { name: 'Học viên Hai' })
    .check();
  await add.getByRole('button', { name: 'Thêm (1)' }).click();
  await expect(
    gv.getByRole('tabpanel').getByRole('row').filter({ hasText: 'Học viên Hai' }),
  ).toBeVisible();
  await shot(gv, 'TC120', 4);

  // 5. hv2 S09 "Điểm của tôi"; hv1 "Làm mới".
  await openS09(hv2, cls);
  await myScore(hv2);
  await expectRow(setRow(hv2, 'Bài 1 · 你好', 'Bộ 1 · Chào hỏi'), ['Đã có điểm', '8/10 · 80%']);
  await expectRow(
    setRow(hv2, 'Bài 2 · 谢谢', 'Bộ 2 · Cảm ơn'),
    ['Chưa làm', 'Hạn nộp 30/10/2026'],
    '—',
  );
  await expectSummary(hv2, { avgEx: '80,0', nEx: 1, score: '24,0', rank: 'Hạng 2/2' });
  await shot(hv2, 'TC120', 5);
  await refresh(hv1);
  const b = await boardRows(hv1);
  expect([b[1]?.rank, b[1]?.name, b[1]?.score]).toEqual(['2', 'Học viên Hai', '24,0']);
  await shot(hv1, 'TC120', 6);

  // 6. hv2 S05 Bộ 2: A, A, B, B → 7/10 late; S09 "Làm mới".
  await doSetUI(hv2, cls, s2.lesson, s2, 'AABB');
  await expect(s06Score(hv2)).toHaveText('7 / 10 điểm (70%)');
  await expect(hv2.locator('[data-screen="S06"]')).toContainText('Nộp muộn');
  await shot(hv2, 'TC120', 7);
  await openS09(hv2, cls);
  await myScore(hv2);
  await refresh(hv2);
  await expectRow(setRow(hv2, 'Bài 2 · 谢谢', 'Bộ 2 · Cảm ơn'), [
    'Đã có điểm',
    'Nộp muộn',
    '7/10 · 70%',
  ]);
  await expectSummary(hv2, { avgEx: '75,0', nEx: 2, score: '22,5' });
  await shot(hv2, 'TC120', 8);
  await resetClock(gv);
});
