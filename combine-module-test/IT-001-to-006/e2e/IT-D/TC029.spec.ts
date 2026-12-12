import { expect, test } from '@playwright/test';
import {
  A05,
  GREETING_TEXT,
  S01,
  S02,
  S11,
  T07,
  gvLan,
  hvByEmail,
  newClass,
  newCurriculum,
  newLesson,
  see,
  shot,
  step,
  stepRegion,
  studentId,
  textBlock,
  toast,
} from './helpers';

test('TC029 [004:AC-1.6] [002:AC-9.1] [002:AC-10.5] [003:AC-17.5] [003:AC-13.5] Bước "Xuất bản" riêng trong Bài Nháp không hiện với HV; S11 trực tiếp → A05', async ({
  browser,
}) => {
  const gv = await gvLan(browser);
  const cur = await newCurriculum(gv.page, 'HSK1 Giao tiếp IT-D02');
  const les = await newLesson(gv.page, cur.id);
  await step(gv.page, les.id, 'Chào hỏi', [textBlock(GREETING_TEXT)], true);
  const hv1 = await studentId(gv.page, 'hv1@sat.dev');
  const cls = await newClass(gv.page, 'Lớp HSK1-D02 Sáng', cur.id, [hv1]);
  const hv = await hvByEmail(browser, gv.page, 'hv1@sat.dev');

  // 1. GV publishes the step on T07.
  await gv.page.goto(T07(cur.id, les.id));
  const s1 = stepRegion(gv.page, 1);
  await s1.getByRole('button', { name: 'Xuất bản', exact: true }).click();
  await expect(gv.page.getByText(/^Đã xuất bản · Đã lưu lúc \d\d:\d\d$/).first()).toBeVisible();
  await expect(s1.getByText('Đã xuất bản', { exact: true })).toBeVisible();
  await see(
    gv.page,
    'Bài chưa xuất bản — học viên chưa thấy bước học nào của Bài này, kể cả bước đã xuất bản.',
  );
  await shot(gv.page, 'TC029', 1);

  // 2. HV S01 → S02.
  await hv.page.goto(S01);
  await hv.page.getByRole('link', { name: /Lớp HSK1-D02 Sáng/ }).click();
  await expect(hv.page).toHaveURL(new RegExp(`${S02(cls.id)}$`));
  await see(hv.page, 'Lớp chưa có bài nào. Giáo viên sẽ cập nhật nội dung sau.');
  await shot(hv.page, 'TC029', 2);

  // 3. Direct S11 of the draft Bài → A05.
  await hv.page.goto(S11(cls.id, les.id));
  await see(hv.page, A05);
  const back = hv.page.locator('[data-screen="A05"]').getByRole('link');
  await expect(back).toHaveAttribute('href', S02(cls.id));
  await expect(hv.page.getByText('Bài 1 · 你好')).toHaveCount(0);
  await expect(hv.page.getByText('Chào hỏi')).toHaveCount(0);
  await shot(hv.page, 'TC029', 3);
});
