import { expect, test } from '@playwright/test';
import {
  GREETING_TEXT,
  S01,
  S03,
  S11,
  exSet,
  greetingSet,
  gvLan,
  hvByEmail,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  see,
  shot,
  step,
  studentId,
  textBlock,
} from './helpers';

const UPCOMING = 'Lớp sẽ bắt đầu vào ngày 02/11/2026. Nội dung sẽ mở từ ngày này.';

test('TC032 [003:AC-12.2] [003:AC-14.1] [003:AC-14.3] [004:AC-13.3] [002:AC-10.1] Lớp "Sắp bắt đầu" (02/11/2026): S01, S02, S11 hiện thông điệp 003 AC-14.3; S03 hiện thông báo lớp chưa bắt đầu (004)', async ({
  browser,
}) => {
  const gv = await gvLan(browser);
  const g = gv.page;
  const cur = await newCurriculum(g, 'HSK1 Giao tiếp IT-D05');
  const les = await newLesson(g, cur.id);
  const st = await step(g, les.id, 'Chào hỏi', [textBlock(GREETING_TEXT)]);
  await exSet(g, les.id, 'Bộ 1 · Chào hỏi', greetingSet());
  await publishLesson(g, les.id);
  const hv1 = await studentId(g, 'hv1@sat.dev');
  await newClass(g, 'Lớp HSK1-D05 Sáng', cur.id, [hv1], '2026-10-26');
  const chieu = await newClass(g, 'Lớp HSK1-D05 Chiều', cur.id, [hv1], '2026-11-02');
  const hv = await hvByEmail(browser, g, 'hv1@sat.dev');

  // 1. S01.
  await hv.page.goto(S01);
  const cardC = hv.page.getByRole('link', { name: /Lớp HSK1-D05 Chiều/ });
  const cardS = hv.page.getByRole('link', { name: /Lớp HSK1-D05 Sáng/ });
  await expect(cardC.getByText('Sắp bắt đầu', { exact: true })).toBeVisible();
  await expect(cardC.getByText('Bắt đầu ngày 02/11/2026', { exact: true })).toBeVisible();
  await expect(cardC.getByRole('progressbar')).toHaveCount(0);
  await expect(cardS.getByText('Đang học', { exact: true })).toBeVisible();
  await shot(hv.page, 'TC032', 1);

  // 2. S02 of the upcoming class.
  await cardC.click();
  await expect(hv.page.getByRole('heading', { name: 'Lớp HSK1-D05 Chiều' })).toBeVisible();
  await see(hv.page, UPCOMING);
  await expect(hv.page.getByText('Bài 1 · 你好')).toHaveCount(0);
  await expect(hv.page.getByText(/Thành viên/)).toHaveCount(0);
  await shot(hv.page, 'TC032', 2);

  // 3. Direct S11.
  await hv.page.goto(S11(chieu.id, les.id));
  await see(hv.page, UPCOMING);
  await expect(hv.page.getByText('Chào hỏi')).toHaveCount(0);
  await expect(hv.page.getByText('Bộ 1 · Chào hỏi')).toHaveCount(0);
  await shot(hv.page, 'TC032', 3);

  // 4. Direct S03.
  await hv.page.goto(S03(chieu.id, st));
  await see(hv.page, 'Lớp chưa bắt đầu. Nội dung sẽ mở từ ngày 02/11/2026.');
  await expect(hv.page.getByText(GREETING_TEXT)).toHaveCount(0);
  await shot(hv.page, 'TC032', 4);
});
