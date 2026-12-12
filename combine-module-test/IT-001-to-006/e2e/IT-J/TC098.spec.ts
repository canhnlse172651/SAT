import { expect, test } from '@playwright/test';
import {
  B1,
  B2,
  S05,
  S11,
  T04,
  answerAndSubmitSet,
  apiSubmitSet,
  clockTo,
  curriculum,
  expectRow,
  expectSummary,
  gvPage,
  hvPage,
  itHooks,
  lessonGroup,
  myScore,
  newClass,
  openS09,
  openSetFromS11,
  refresh,
  s06Score,
  seeded,
  setDeadline,
  setDeadlineUI,
  setRow,
  shot,
} from './helpers';

itHooks();

test('TC098 [008:AC-1.11] [008:AC-1.8] [008:AC-11.1] [008:AC-11.2] [008:AC-2.1] [003:AC-21.3] [005:AC-23.8] [005:AC-23.10] Bộ không hạn không liệt kê/tính; đặt hạn ở T04 → "Chưa làm" chưa tính; nộp qua S05 → tính', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  await clockTo(gv, '2026-10-30 09:00');
  const ids = await seeded(gv);
  const cur = await curriculum(gv, 'HSK1 Giao tiếp IT-J03', [B1, B2]);
  const s1 = cur.set('Bộ 1 · Chào hỏi');
  const s2 = cur.set('Bộ 2 · Cảm ơn');
  const cls = await newClass(gv, 'Lớp HSK1-J03 Sáng', cur.cur, [ids.hv1]);
  await setDeadline(gv, cls, s1.id, '2026-10-31');
  const hv1 = await hvPage(browser, ids.hv1);
  await apiSubmitSet(hv1, cls, s1, 'AABA'); // 8/10

  // 1. S11 "Bài 2 · 谢谢" tab Bài tập → "Bộ 2 · Cảm ơn" (S05).
  await hv1.goto(`${S11(cls, s2.lesson)}?tab=bai-tap`);
  const row = hv1.locator('.hv-row', {
    has: hv1.locator('.hv-row__title', { hasText: /^Bộ 2 · Cảm ơn$/ }),
  });
  await expect(row).toContainText('Chưa mở');
  await expect(row).toContainText('Giáo viên chưa đặt hạn nộp');
  await hv1.goto(S05(cls, s2.id));
  const s05 = hv1.locator('[data-screen="S05"]');
  await expect(s05).toContainText('Chưa mở');
  await expect(s05).toContainText('Giáo viên chưa đặt hạn nộp');
  await expect(hv1.getByRole('button', { name: /Bắt đầu làm|Tiếp tục làm/ })).toHaveCount(0);
  await shot(hv1, 'TC098', 1);

  // 2. S09 "Điểm của tôi".
  await openS09(hv1, cls);
  await myScore(hv1);
  await expectRow(setRow(hv1, 'Bài 1 · 你好', 'Bộ 1 · Chào hỏi'), ['Đã có điểm'], '80/100');
  await expect(lessonGroup(hv1, 'Bài 2 · 谢谢')).toHaveCount(0);
  await expect(hv1.locator('.rk-mine').getByText('Bộ 2 · Cảm ơn')).toHaveCount(0);
  await expectSummary(hv1, { avgEx: '80,0', nEx: 1, submitted: '1/1', score: '24,0' });
  await shot(hv1, 'TC098', 2);

  // 3. GV T04 tab "Nội dung": "Đặt hạn" of Bộ 2 → 31/10/2026 → "Áp dụng".
  await gv.goto(T04(cls, 'noi-dung'));
  await setDeadlineUI(gv, 'Bộ 2 · Cảm ơn', '2026-10-31');
  await expect(
    gv.getByText('Đã đặt hạn nộp 23:59 31/10/2026. Nhắc học viên chưa làm lúc 08:00 ngày hạn.', {
      exact: true,
    }),
  ).toBeVisible();
  await expect(gv.getByRole('button', { name: /^Hạn nộp Bộ 2 · Cảm ơn: / })).toHaveText(
    '31/10/2026',
  );
  await shot(gv, 'TC098', 3);

  // 4. hv1 "Làm mới".
  await refresh(hv1);
  await expectRow(
    setRow(hv1, 'Bài 2 · 谢谢', 'Bộ 2 · Cảm ơn'),
    ['Chưa làm', 'Hạn nộp 31/10/2026'],
    '—',
  );
  await expectSummary(hv1, { avgEx: '80,0', nEx: 1, submitted: '1/2', score: '24,0' });
  await shot(hv1, 'TC098', 4);

  // 5. S05 Bộ 2 → 10/10.
  await openSetFromS11(hv1, cls, s2.lesson, 'Bộ 2 · Cảm ơn');
  await answerAndSubmitSet(hv1, cls, s2, 'AAAA');
  await expect(s06Score(hv1)).toHaveText('10 / 10 điểm (100%)');
  await shot(hv1, 'TC098', 5);

  // 6. S09 "Làm mới".
  await openS09(hv1, cls);
  await myScore(hv1);
  await refresh(hv1);
  await expectRow(
    setRow(hv1, 'Bài 2 · 谢谢', 'Bộ 2 · Cảm ơn'),
    ['Đã có điểm', '10/10 · 100%'],
    '100/100',
  );
  await expectSummary(hv1, {
    avgEx: '90,0',
    nEx: 2,
    submitted: '2/2',
    formula: '30% × 90,0 + 70% × 0,0 = 27,0',
  });
  await shot(hv1, 'TC098', 6);
});
