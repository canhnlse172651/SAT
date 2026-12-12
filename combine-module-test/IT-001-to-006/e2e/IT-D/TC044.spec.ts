import { expect, test } from '@playwright/test';
import {
  A05,
  GREETING_TEXT,
  GV_VIEW,
  NOT_MEMBER,
  ORIGIN,
  S03,
  S05,
  T07,
  T21,
  call,
  exSet,
  greetingSet,
  gvLan,
  hvById,
  newClass,
  newCurriculum,
  newLesson,
  ok,
  publishLesson,
  setDeadline,
  shot,
  step,
  studentId,
  textBlock,
} from './helpers';

test('TC044 [002:AC-17.2] [004:AC-13.1] [003:AC-14.5] [005:AC-21.9] [002:NFR-6] Khác workspace: GV Thầy Bình mở T07/T21 Bài của Cô Lan → A05; HV của Thầy Bình mở S03/S05 lớp của Cô Lan → từ chối, về S01', async ({
  browser,
}) => {
  // Cô Lan's data.
  const gv = await gvLan(browser);
  const g = gv.page;
  const cur = await newCurriculum(g, 'HSK1 Giao tiếp IT-D17');
  const les = await newLesson(g, cur.id);
  const st = await step(g, les.id, 'Chào hỏi', [textBlock(GREETING_TEXT)]);
  const b1 = await exSet(g, les.id, 'Bộ 1 · Chào hỏi', greetingSet());
  await publishLesson(g, les.id);
  const hv1 = await studentId(g, 'hv1@sat.dev');
  const sang = await newClass(g, 'Lớp HSK1-D17 Sáng', cur.id, [hv1]);
  await setDeadline(g, sang.id, b1, '2026-10-31');

  // Thầy Bình registers (A02), has class "Lớp HSK1-D17 Tối" with an activated HV Lê Thu Hà.
  const bctx = await browser.newContext({ viewport: GV_VIEW, baseURL: ORIGIN });
  const bp = await bctx.newPage();
  await call(bp, 'DELETE', '/dev/throttles');
  const reg = await call(bp, 'POST', '/auth/register', {
    displayName: 'Thầy Bình',
    email: 'binh.it@sat.dev',
    password: 'BinhHSK2026',
    passwordConfirm: 'BinhHSK2026',
  });
  expect(reg.status, JSON.stringify(reg.body)).toBe(201);
  const ha = await ok(bp, 'POST', '/students', {
    displayName: 'Lê Thu Hà',
    email: 'd.le.thu.ha@sat.dev',
  });
  await ok(bp, 'POST', `/students/${ha.id}/activate`, {});
  await expect
    .poll(async () => (await ok(bp, 'GET', `/students/${ha.id}`)).status, { timeout: 20_000 })
    .toBe('active');
  const mail = await ok(bp, 'GET', '/dev/outbox?to=d.le.thu.ha@sat.dev&tag=activation');
  expect((mail.emails ?? mail.items ?? mail).length).toBeGreaterThan(0);
  const bcur = await newCurriculum(bp, 'HSK1 Thầy Bình IT-D17');
  await newClass(bp, 'Lớp HSK1-D17 Tối', bcur.id, [ha.id]);
  const hv = await hvById(browser, ha.id);
  const h = hv.page;

  // 1. Thầy Bình opens T07 of Cô Lan's Bài.
  await bp.goto(T07(cur.id, les.id));
  await expect(bp.getByText(A05, { exact: true })).toBeVisible();
  for (const t of ['Bài 1 · 你好', 'Chào hỏi', 'Bộ 1 · Chào hỏi'])
    await expect(bp.getByText(t)).toHaveCount(0);
  await shot(bp, 'TC044', 1);

  // 2. T21.
  await bp.goto(T21(cur.id, les.id));
  await expect(bp.getByText(A05, { exact: true })).toBeVisible();
  await expect(bp.getByText(GREETING_TEXT)).toHaveCount(0);
  await expect(bp.getByText('Bài 1 · 你好')).toHaveCount(0);
  await shot(bp, 'TC044', 2);

  // 3. Lê Thu Hà opens S03 of Cô Lan's class.
  await h.goto(S03(sang.id, st));
  await expect.soft(h.getByText(NOT_MEMBER, { exact: true }).first()).toBeVisible();
  await expect.soft(h).toHaveURL(/\/hv$/);
  await expect(h.getByText(GREETING_TEXT)).toHaveCount(0);
  await shot(h, 'TC044', 3);
  if (h.url().endsWith('/hv')) {
    const cards = h.locator('[data-screen="S01"] .hv-class-card');
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toContainText('Lớp HSK1-D17 Tối');
  }

  // 4. S05.
  await h.goto(S05(sang.id, b1));
  await expect.soft(h.getByText(NOT_MEMBER, { exact: true }).first()).toBeVisible();
  await expect.soft(h).toHaveURL(/\/hv$/);
  await expect(h.getByText('Bộ 1 · Chào hỏi')).toHaveCount(0);
  await expect(h.getByText('你好 nghĩa là gì?')).toHaveCount(0);
  await shot(h, 'TC044', 4);
});
