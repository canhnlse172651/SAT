import { expect, test, type Page } from '@playwright/test';
import {
  GREETING_TEXT,
  NOT_MEMBER,
  S02,
  S03,
  S05,
  S11,
  call,
  exSet,
  greetingSet,
  gvLan,
  hvByEmail,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  setDeadline,
  shot,
  step,
  studentId,
  textBlock,
} from './helpers';

test('TC043 [003:AC-14.5] [005:AC-21.9] [004:AC-13.2] [004:NFR-6] [005:NFR-9] HV cùng workspace không thuộc lớp mở đường dẫn S02/S11/S03/S05 → "Bạn không thuộc lớp này hoặc lớp không còn tồn tại" và về S01', async ({
  browser,
}) => {
  const gv = await gvLan(browser);
  const g = gv.page;
  const cur = await newCurriculum(g, 'HSK1 Giao tiếp IT-D16');
  const les = await newLesson(g, cur.id);
  const st = await step(g, les.id, 'Chào hỏi', [textBlock(GREETING_TEXT)]);
  const b1 = await exSet(g, les.id, 'Bộ 1 · Chào hỏi', greetingSet());
  await publishLesson(g, les.id);
  const [hv1, hv3] = [await studentId(g, 'hv1@sat.dev'), await studentId(g, 'hv3@sat.dev')];
  const sang = await newClass(g, 'Lớp HSK1-D16 Sáng', cur.id, [hv1]);
  await newClass(g, 'Lớp HSK1-D16 Chiều', cur.id, [hv3]);
  await setDeadline(g, sang.id, b1, '2026-10-31');
  const c = await hvByEmail(browser, g, 'hv3@sat.dev');
  const h = c.page;

  const refused = async (p: Page, n: number) => {
    await expect(p.getByText(NOT_MEMBER, { exact: true }).first()).toBeVisible();
    await expect(p).toHaveURL(/\/hv$/);
    const cards = p.locator('[data-screen="S01"] .hv-class-card');
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toContainText('Lớp HSK1-D16 Chiều');
    await expect(p.getByText('Lớp HSK1-D16 Sáng')).toHaveCount(0);
    await shot(p, 'TC043', n);
  };

  // 1. S02 of the other class.
  await h.goto(S02(sang.id));
  await refused(h, 1);
  await expect(h.getByText(/Thành viên/)).toHaveCount(0);

  // 2. S11.
  await h.goto(S11(sang.id, les.id));
  await refused(h, 2);
  await expect(h.getByText('Bài 1 · 你好')).toHaveCount(0);

  // 3. S03.
  await h.goto(S03(sang.id, st));
  await refused(h, 3);
  await expect(h.getByText(GREETING_TEXT)).toHaveCount(0);

  // 4. S05: no title, no question, no attempt.
  await h.goto(S05(sang.id, b1));
  await refused(h, 4);
  await expect(h.getByText('Bộ 1 · Chào hỏi')).toHaveCount(0);
  await expect(h.getByText('你好 nghĩa là gì?')).toHaveCount(0);
  const impact = await call(g, 'POST', `/classes/${sang.id}/visibility/preview`, {
    hidden: true,
    scope: { kind: 'section', lessonId: les.id, section: 'exercise' },
  });
  expect(impact.body.inProgress).toBe(0);
});
