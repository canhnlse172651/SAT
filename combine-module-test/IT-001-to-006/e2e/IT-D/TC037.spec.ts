import { expect, test } from '@playwright/test';
import {
  A05,
  S02,
  S03,
  S04,
  S11,
  deckBlock,
  exSet,
  greetingSet,
  gvLan,
  hvByEmail,
  hvRow,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  see,
  setDeadline,
  setVisibility,
  shot,
  step,
  studentId,
} from './helpers';

test('TC037 [003:AC-17.5] [004:AC-13.4] [004:NFR-6] [002:AC-10.5] HV thành viên mở đường dẫn S03/S04 của phần Bài học đang ẩn với lớp mình → A05, không lộ bước; HV lớp khác vẫn mở được', async ({
  browser,
}) => {
  const gv = await gvLan(browser);
  const g = gv.page;
  const cur = await newCurriculum(g, 'HSK1 Giao tiếp IT-D10');
  const les = await newLesson(g, cur.id);
  const st = await step(g, les.id, 'Chào hỏi', [deckBlock()]);
  const b1 = await exSet(g, les.id, 'Bộ 1 · Chào hỏi', greetingSet());
  await publishLesson(g, les.id);
  const [hv1, hv2] = [await studentId(g, 'hv1@sat.dev'), await studentId(g, 'hv2@sat.dev')];
  const sang = await newClass(g, 'Lớp HSK1-D10 Sáng', cur.id, [hv1]);
  const chieu = await newClass(g, 'Lớp HSK1-D10 Chiều', cur.id, [hv2]);
  await setDeadline(g, sang.id, b1, '2026-10-31');
  await setDeadline(g, chieu.id, b1, '2026-10-31');
  await setVisibility(g, sang.id, les.id, 'lesson', true);
  await g.waitForTimeout(5_000);
  const a = await hvByEmail(browser, g, 'hv1@sat.dev');
  const b = await hvByEmail(browser, g, 'hv2@sat.dev');

  // 1. HV1 opens the saved S03 link.
  await a.page.goto(S03(sang.id, st));
  await see(a.page, A05);
  const back = a.page.locator('[data-screen="A05"]').getByRole('link');
  await expect(a.page.getByText('Chào hỏi')).toHaveCount(0);
  await expect(a.page.getByText('Thẻ chào hỏi')).toHaveCount(0);
  await shot(a.page, 'TC037', 1);
  const href = await back.getAttribute('href');
  expect.soft(href, 'A05 back button leads to S02 of the class').toBe(S02(sang.id));

  // 2. Back to S02.
  await back.click();
  await expect.soft(a.page).toHaveURL(new RegExp(`${S02(sang.id)}$`));
  if (!a.page.url().endsWith(S02(sang.id))) await a.page.goto(S02(sang.id)); // keep checking the rest
  const row = hvRow(a.page, 'Bài 1 · 你好');
  await expect(row.locator('.chip', { hasText: /^Bài tập$/ })).toBeVisible();
  await expect(row.locator('.chip', { hasText: /^Bài học$/ })).toHaveCount(0);
  await shot(a.page, 'TC037', 2);

  // 3. HV1 opens the saved S04 link.
  await a.page.goto(S04(sang.id, st));
  await see(a.page, A05);
  await expect(a.page.locator('.fc-front')).toHaveCount(0);
  await expect(a.page.getByText('你好')).toHaveCount(0);
  await shot(a.page, 'TC037', 3);

  // 4. HV2 (Chiều) opens S03 and S04.
  await b.page.goto(S11(chieu.id, les.id, 'bai-hoc'));
  await hvRow(b.page, 'Chào hỏi').click();
  await expect(b.page.getByRole('heading', { level: 1, name: 'Chào hỏi' })).toBeVisible();
  await see(b.page, '5 thẻ · Đã thuộc 0/5');
  await b.page.getByRole('button', { name: 'Học flashcard' }).click();
  await expect(b.page.getByText('Thẻ 1/5')).toBeVisible();
  await shot(b.page, 'TC037', 4);
});
