import { expect, test } from '@playwright/test';
import {
  GREETING_TEXT,
  S03,
  S06,
  T04,
  doSet,
  exSet,
  greetingSet,
  gvLan,
  hvByEmail,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  score,
  see,
  setDeadline,
  shot,
  step,
  studentId,
  textBlock,
} from './helpers';

test('TC067 [004:AC-10.3] [005:AC-23.11] [003:AC-21.6] [005:AC-17.5] DT nút "Luyện tập" trên S03 — hàng 3: HV đã nộp → nút mở S06; GV xóa hạn → nút vẫn mở S06', async ({
  browser,
}) => {
  const gv = await gvLan(browser);
  const g = gv.page;
  const cur = await newCurriculum(g, 'HSK1 Giao tiếp IT-F04');
  const les = await newLesson(g, cur.id);
  const st = await step(g, les.id, 'Chào hỏi', [textBlock(GREETING_TEXT)]);
  const b1 = await exSet(g, les.id, 'Bộ 1 · Chào hỏi', greetingSet(st));
  await publishLesson(g, les.id);
  const [hv1, hv2] = [await studentId(g, 'hv1@sat.dev'), await studentId(g, 'hv2@sat.dev')];
  const cls = await newClass(g, 'Lớp HSK1-F04 Sáng', cur.id, [hv1, hv2]);
  await setDeadline(g, cls.id, b1, '2026-10-31');
  const a = await hvByEmail(browser, g, 'hv1@sat.dev');
  const b = await hvByEmail(browser, g, 'hv2@sat.dev');
  await doSet(a.page, cls.id, b1, ['Xin chào', '谢谢']);

  // 1. HV1: S03 → "Luyện tập: Bộ 1 · Chào hỏi" → S06 10/10.
  await a.page.goto(S03(cls.id, st));
  await a.page.getByRole('link', { name: 'Luyện tập: Bộ 1 · Chào hỏi' }).click();
  await expect(a.page).toHaveURL(new RegExp(`${S06(cls.id, b1)}$`));
  await expect(a.page).toHaveTitle(/Xem lại bài làm/);
  await expect(a.page.locator('.ex-review__score')).toContainText(score(10, 10));
  await shot(a.page, 'TC067', 1);

  // 2. GV clears the deadline (T04 Nội dung → field → "Xóa").
  await g.goto(T04(cls.id, 'noi-dung'));
  const field = g.getByRole('button', { name: /^Hạn nộp Bộ 1 · Chào hỏi: / });
  await field.click();
  await g
    .getByRole('dialog', { name: 'Hạn nộp Bộ 1 · Chào hỏi' })
    .getByRole('button', { name: 'Xóa', exact: true })
    .click();
  await see(g, 'Đã xóa hạn nộp. Bộ bài tập chuyển sang “Chưa mở” với học viên.');
  await expect(field).toHaveText('Đặt hạn');
  await shot(g, 'TC067', 2);

  // 3. HV1 re-opens S03: the button still opens S06 with 10/10.
  await a.page.goto(S03(cls.id, st));
  const link = a.page.getByRole('link', { name: 'Luyện tập: Bộ 1 · Chào hỏi' });
  await expect(link).toBeVisible();
  await link.click();
  await expect(a.page).toHaveURL(new RegExp(`${S06(cls.id, b1)}$`));
  await expect(a.page.locator('.ex-review__score')).toContainText(score(10, 10));
  await shot(a.page, 'TC067', 3);

  // 4. HV2: button disabled with "Chưa mở".
  await b.page.goto(S03(cls.id, st));
  const btn = b.page.getByRole('button', { name: 'Luyện tập: Bộ 1 · Chào hỏi' });
  await btn.scrollIntoViewIfNeeded();
  await expect(btn).toBeDisabled();
  await expect(
    b.page.locator('.sv-practice__row').filter({ has: btn }).getByText('Chưa mở', { exact: true }),
  ).toBeVisible();
  await shot(b.page, 'TC067', 4);
});
