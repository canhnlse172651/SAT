import { expect, test } from '@playwright/test';
import { e3, evidence, freshStudents, gvPage, hvPage, mcq, newClass, panelBoard, scheduledExam, startOnScreen, uid } from './helpers';

test('[006:AC-9.13] TC-127 1280 px: the top bar "Thoát · Làm bài thi" across the window, no 390 px bars, stays on scroll', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const [h] = await freshStudents(page, 1);
  const A = await newClass(page, [h!]);
  const name = `TC-127 ${uid()}`;
  // E3 + one long question to scroll ("cuộn câu hỏi dài").
  const content = e3();
  content.questions.push(mcq(`Đọc kỹ rồi chọn: ${'我叫小明。我是学生。我家有四口人。'.repeat(60)}`, [{ text: 'Đúng', correct: true }, { text: 'Sai' }]));
  await scheduledExam(page, { name, classIds: [A.id], content });
  const hv = await hvPage(browser, h!, { viewport: { width: 1280, height: 800 } });
  const p = hv.page;
  await startOnScreen(p, name);
  const exit = p.getByRole('button', { name: 'Thoát', exact: true });
  const title = p.getByRole('heading', { name: 'Làm bài thi', level: 1 });

  // 1. The top bar.
  const bar = p.locator('header', { has: exit });
  const b = (await bar.boundingBox())!;
  expect(b.x).toBe(0);
  expect(b.y).toBe(0);
  expect(b.width, 'across the whole window').toBe(1280);
  await expect(exit).toHaveText('Thoát');
  await expect(exit.locator('svg[data-icon="back"]'), 'back arrow').toHaveCount(1);
  await expect(title).toBeVisible();
  expect((await exit.boundingBox())!.x, '"Thoát" on the left of "Làm bài thi"').toBeLessThan((await title.boundingBox())!.x);
  // None of the 390 px bars.
  await expect(p.getByRole('heading', { name, level: 1 })).toHaveCount(0);
  await expect(p.getByRole('button', { name: /^Câu \d+\/\d+$/ })).toHaveCount(0);
  await expect(p.getByRole('timer')).toHaveCount(1);
  await expect(p.getByRole('button', { name: 'Nộp bài' })).toHaveCount(1);
  // Scroll the long question: the bar stays.
  await panelBoard(p).getByRole('button', { name: /^Câu 4 · / }).click();
  const prompt = p.getByRole('region', { name: 'Câu 4' }).getByText(/^Đọc kỹ rồi chọn/);
  const pb = (await prompt.boundingBox())!;
  await p.mouse.move(pb.x + 100, 400);
  await p.mouse.wheel(0, 1500);
  await expect
    .poll(() => p.evaluate(() => [...document.querySelectorAll('*')].some((e) => e.scrollTop > 0) || window.scrollY > 0), {
      message: 'the long question scrolled',
    })
    .toBe(true);
  await expect(exit).toBeInViewport({ ratio: 1 });
  await expect(title).toBeInViewport({ ratio: 1 });
  expect((await bar.boundingBox())!.y).toBe(0);
  await evidence(p, 'TC-127', 1);
  // 2. "Thoát" of the top bar.
  await exit.click();
  const dialog = p.getByRole('alertdialog', { name: 'Thoát bài thi?' });
  await expect(dialog).toContainText(
    'Đồng hồ vẫn chạy khi bạn thoát. Bạn có thể quay lại làm tiếp trước khi hết giờ; khi hết giờ, bài được nộp tự động.',
  );
  await expect(dialog.getByRole('button')).toHaveText(['Ở lại', 'Thoát']);
  await evidence(p, 'TC-127', 2);
});
