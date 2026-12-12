import { expect, test } from '@playwright/test';
import { binhPage, ensureCurriculum, expectA05, lanPage, shot } from './helpers';

test('TC002 [001:AC-16.2] [002:AC-17.2] [004:AC-13.1] [005:AC-21.2] Thầy Bình mở trực tiếp URL giáo trình, Bài, tab Bài học, bộ thẻ, tab Bài tập T09 và T21 của Cô Lan → A05 giống hệt id không tồn tại', async ({
  browser,
}) => {
  const { page: lan } = await lanPage(browser);
  const g = await ensureCurriculum(lan, 'HSK1 Giao tiếp IT-A');
  const G = g.id;
  const B = g.lessons[0]!.id;
  const { page: binh } = await binhPage(browser, 'binh.it.a2@sat.dev');
  const hidden = [
    'HSK1 Giao tiếp IT-A',
    'Bài 1 · 你好',
    'Chào hỏi',
    'Bộ 1 · Chào hỏi',
    'Dùng bởi',
    '你好 nghĩa là gì?',
  ];
  const norm = (t: string) => t.replace(/\s+/g, ' ').trim();

  // 1. T06.
  await binh.goto(`/gv/giao-trinh/${G}`);
  const t1 = await expectA05(binh, hidden);
  await shot(binh, 'TC002', 1);
  // 2. T18.
  await binh.goto(`/gv/giao-trinh/${G}/bai/${B}`);
  await expectA05(binh, hidden);
  await shot(binh, 'TC002', 2);
  // 3. T07 + T08.
  await binh.goto(`/gv/giao-trinh/${G}/bai/${B}/bai-hoc`);
  await expectA05(binh, hidden);
  await shot(binh, 'TC002', '3a');
  await binh.goto(`/gv/giao-trinh/${G}/bai/${B}/the-tu`);
  await expectA05(binh, hidden);
  await shot(binh, 'TC002', '3b');
  // 4. T09.
  await binh.goto(`/gv/giao-trinh/${G}/bai/${B}/thu-cong`);
  await expectA05(binh, hidden);
  await shot(binh, 'TC002', 4);
  // 5. T21.
  await binh.goto(`/gv/giao-trinh/${G}/bai/${B}/xem-truoc`);
  await expectA05(binh, hidden);
  await shot(binh, 'TC002', 5);
  // 6. Missing id: the same A05.
  await binh.goto('/gv/giao-trinh/000000000000000000000000');
  const t6 = await expectA05(binh, hidden);
  expect.soft(norm(t6)).toBe(norm(t1));
  await shot(binh, 'TC002', 6);

  // 7. Cô Lan's data unchanged.
  await lan.goto(`/gv/giao-trinh/${G}`);
  await expect.soft(lan.getByRole('heading', { level: 1 })).toContainText('HSK1 Giao tiếp IT-A');
  await expect.soft(lan.getByText('Bài 1 · 你好').first()).toBeVisible();
  await lan.goto(`/gv/giao-trinh/${G}/bai/${B}/bai-hoc`);
  await expect.soft(lan.getByRole('textbox', { name: /^Tên bước học/ }).first()).toHaveValue('Chào hỏi');
  await lan.goto(`/gv/giao-trinh/${G}/bai/${B}/thu-cong`);
  await expect.soft(lan.getByRole('textbox', { name: 'Tiêu đề' }).first()).toHaveValue('Bộ 1 · Chào hỏi');
  await shot(lan, 'TC002', 7);
});
