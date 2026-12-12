import { expect, test } from '@playwright/test';
import {
  GREETING_TEXT,
  S01,
  S05,
  S06,
  call,
  exSet,
  greetingSet,
  gvLan,
  hvByEmail,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  see,
  setDeadline,
  shot,
  step,
  studentId,
  textBlock,
} from './helpers';

const UPCOMING = 'Lớp sẽ bắt đầu vào ngày 02/11/2026. Nội dung sẽ mở từ ngày này.';

test('TC034 [003:AC-14.3] [003:AC-21.2] [005:AC-21.1] [005:AC-21.3] HV mở trực tiếp S05 của bộ (đã có hạn) trong lớp "Sắp bắt đầu" → thông điệp lớp chưa bắt đầu (spec 005 AC-21.3 nói A05 — lệch spec)', async ({
  browser,
}) => {
  const gv = await gvLan(browser);
  const g = gv.page;
  const cur = await newCurriculum(g, 'HSK1 Giao tiếp IT-D07');
  const les = await newLesson(g, cur.id);
  await step(g, les.id, 'Chào hỏi', [textBlock(GREETING_TEXT)]);
  const b1 = await exSet(g, les.id, 'Bộ 1 · Chào hỏi', greetingSet());
  await publishLesson(g, les.id);
  const hv1 = await studentId(g, 'hv1@sat.dev');
  await newClass(g, 'Lớp HSK1-D07 Sáng', cur.id, [hv1], '2026-10-26');
  const chieu = await newClass(g, 'Lớp HSK1-D07 Chiều', cur.id, [hv1], '2026-11-02');
  await setDeadline(g, chieu.id, b1, '2026-11-05');
  const hv = await hvByEmail(browser, g, 'hv1@sat.dev');

  // 1. Direct S05 of Bộ 1 in the upcoming class.
  await hv.page.goto(S05(chieu.id, b1));
  await see(hv.page, UPCOMING);
  await expect(hv.page.getByText('Bộ 1 · Chào hỏi')).toHaveCount(0);
  await expect(hv.page.getByText('你好 nghĩa là gì?')).toHaveCount(0);
  await expect(hv.page.getByRole('button', { name: 'Bắt đầu làm' })).toHaveCount(0);
  await shot(hv.page, 'TC034', 1);

  // 2. Direct S06.
  await hv.page.goto(S06(chieu.id, b1));
  await see(hv.page, UPCOMING);
  await expect(hv.page.getByText(/điểm \(/)).toHaveCount(0);
  await expect(hv.page.getByText('Bộ 1 · Chào hỏi')).toHaveCount(0);
  await shot(hv.page, 'TC034', 2);

  // 3. S01: still "Sắp bắt đầu"; no attempt was created.
  await hv.page.goto(S01);
  const card = hv.page.getByRole('link', { name: /Lớp HSK1-D07 Chiều/ });
  await expect(card.getByText('Sắp bắt đầu', { exact: true })).toBeVisible();
  await expect(card.getByText('Bắt đầu ngày 02/11/2026', { exact: true })).toBeVisible();
  // No attempt: no submission (005 T14 list) and no attempt in progress (003 visibility impact).
  const subs = await call(g, 'GET', `/exercises/classes/${chieu.id}/sets/${b1}/submissions`);
  expect(subs.status).toBe(200);
  expect(subs.body.items).toHaveLength(0);
  const impact = await call(g, 'POST', `/classes/${chieu.id}/visibility/preview`, {
    hidden: true,
    scope: { kind: 'section', lessonId: les.id, section: 'exercise' },
  });
  expect(impact.body.inProgress).toBe(0);
  await shot(hv.page, 'TC034', 3);
});
