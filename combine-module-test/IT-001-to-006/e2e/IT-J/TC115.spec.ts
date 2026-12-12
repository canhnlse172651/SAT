import { expect, test } from '@playwright/test';
import {
  B1,
  advanceClock,
  apiSubmitExam,
  apiSubmitSet,
  boardRows,
  call,
  curriculum,
  exam,
  expectSummary,
  expectRow,
  gvAt,
  hvPage,
  itHooks,
  myScore,
  newClass,
  openS09,
  rankingSeg,
  resetClock,
  seeded,
  setDeadline,
  setRow,
  shot,
} from './helpers';

itHooks();

test('TC115 [008:AC-9.1] [008:AC-9.2] [008:AC-9.3] [008:NFR-7] [003:AC-14.5] [001:AC-16.3] Quyền riêng tư S09: chỉ ảnh, họ tên, hạng, điểm của bạn cùng lớp; HV không thuộc lớp mở S09 / S02 / T04 bị chặn', async ({
  browser,
}) => {
  const gv = await gvAt(browser, '2026-10-30 09:00');
  const ids = await seeded(gv);
  const cur = await curriculum(gv, 'HSK1 Giao tiếp IT-J20', [{ name: B1.name, sets: B1.sets }]);
  const s1 = cur.set('Bộ 1 · Chào hỏi');
  const sang = await newClass(gv, 'Lớp HSK1-J20 Sáng', cur.cur, [ids.hv1, ids.hv2]);
  const chieu = await newClass(gv, 'Lớp HSK1-J20 Chiều', cur.cur, [ids.hv3]);
  await setDeadline(gv, sang, s1.id, '2026-10-31');
  const hv1 = await hvPage(browser, ids.hv1);
  const hv2 = await hvPage(browser, ids.hv2);
  await apiSubmitSet(hv1, sang, s1, 'AAAB'); // 9
  await apiSubmitSet(hv2, sang, s1, 'ABAB'); // 7
  const ex = await exam(gv, {
    name: 'Kiểm tra giữa kỳ HSK1 IT-J20',
    classIds: [sang],
    opensAt: '2026-10-30 09:05',
    dur: 45,
    closesAt: '2026-10-30 21:00',
  });
  await advanceClock(gv, 5 * 60_000);
  await apiSubmitExam(hv2, ex, 'AABA'); // 8/10

  // 1. hv1 S09 Sáng "Xếp hạng".
  await openS09(hv1, sang);
  await rankingSeg(hv1);
  expect((await boardRows(hv1)).map((r) => [r.rank, r.name, r.score, r.medal])).toEqual([
    ['1', 'Học viên Hai', '77,0', 'Vàng'],
    ['2', 'Học viên Một', '27,0', 'Bạc'],
  ]);
  const hai = hv1.locator('.rk-pod, .rk-lrow').filter({ hasText: 'Học viên Hai' });
  await expect(hai.locator('[class*="avatar"]').first()).toHaveText('HH');
  const board = hv1.locator('[data-screen="S09"]');
  for (const s of [
    '@sat.dev',
    'TB bài tập',
    'TB bài thi',
    '/100',
    'Đã kích hoạt',
    'Đã khóa',
    '70,0',
    '80,0',
  ])
    await expect(board, s).not.toContainText(s);
  // What reaches the device (NFR-7): no e-mail, TB, items or status of classmates.
  const payload = JSON.stringify((await call(hv1, 'GET', `/api/learn/ranking/${sang}`)).body);
  expect(payload).not.toContain('hv2@sat.dev');
  const body = JSON.parse(payload);
  // Classmates: only id, name, rank, score (+ me flag). hv1's own breakdown may list his own class items.
  for (const r of body.top) expect(Object.keys(r).sort()).toEqual(['id', 'me', 'name', 'rank', 'score']);
  expect(payload).not.toContain('"got":8');
  await shot(hv1, 'TC115', 1);

  // 2. "Điểm của tôi".
  await myScore(hv1);
  await expectRow(setRow(hv1, 'Bài 1 · 你好', 'Bộ 1 · Chào hỏi'), ['9/10 · 90%']);
  await expectSummary(hv1, { score: '27,0' });
  await expect(hv1.locator('.rk-mine')).not.toContainText('Học viên Hai');
  await shot(hv1, 'TC115', 2);

  // 3. /hv/xep-hang?lop=<Chiều>.
  await hv1.goto(`/hv/xep-hang?lop=${chieu}`);
  await expect(hv1.getByText('Không tìm thấy lớp.', { exact: true })).toBeVisible();
  await expect(hv1.locator('body')).not.toContainText('Lớp HSK1-J20 Chiều');
  await expect(hv1.locator('.rk-pod, .rk-lrow')).toHaveCount(0);
  await shot(hv1, 'TC115', 3);

  // 4. /hv/lop/<Chiều> (S02).
  await hv1.goto(`/hv/lop/${chieu}`);
  await expect(hv1.getByText('Bạn không thuộc lớp này hoặc lớp không còn tồn tại')).toBeVisible();
  await expect(hv1).toHaveURL(/\/hv$/);
  await expect(hv1.locator('[data-screen="S01"]')).toBeVisible(); // S01 "Lớp của tôi"
  await shot(hv1, 'TC115', 4);

  // 5. /gv/lop-hoc/<Sáng>?tab=xep-hang.
  await hv1.goto(`/gv/lop-hoc/${sang}?tab=xep-hang`);
  await expect(hv1).toHaveURL(/\/hv$/);
  await expect(hv1.locator('[data-screen="S01"]')).toBeVisible(); // S01 "Lớp của tôi"
  await expect(hv1.locator('[data-screen="T04-xep-hang"]')).toHaveCount(0);
  await expect(hv1.locator('body')).not.toContainText('hv2@sat.dev');
  await shot(hv1, 'TC115', 5);

  // 6. hv3 /hv/xep-hang?lop=<Sáng>.
  const hv3 = await hvPage(browser, ids.hv3);
  await hv3.goto(`/hv/xep-hang?lop=${sang}`);
  await expect(hv3.getByText('Không tìm thấy lớp.', { exact: true })).toBeVisible();
  await expect(hv3.locator('body')).not.toContainText('Lớp HSK1-J20 Sáng');
  await expect(hv3.locator('.rk-pod, .rk-lrow')).toHaveCount(0);
  await shot(hv3, 'TC115', 6);
  await resetClock(gv);
});
