import { expect, test } from '@playwright/test';
import { boardStates, card, evidence, freshStudents, gvPage, hvPage, mcqs, newClass, panel, panelBoard, scheduledExam, startOnScreen, uid } from './helpers';

test('[006:AC-9.14] TC-128 1280 px left panel: Bài thi, Thời gian còn lại, Câu hỏi + "Đã trả lời", live states, own scroll for 60 numbers', async ({
  browser,
}) => {
  const { page } = await gvPage(browser);
  const [h] = await freshStudents(page, 1);
  const A = await newClass(page, [h!]);
  const name = `TC-128 ${uid()}`;
  const n60 = `TC-128 60 câu ${uid()}`;
  await scheduledExam(page, { name, classIds: [A.id] });
  await scheduledExam(page, { name: n60, classIds: [A.id], content: mcqs(60) });
  const hv = await hvPage(browser, h!, { viewport: { width: 1280, height: 800 } });
  const p = hv.page;
  await startOnScreen(p, name);
  // Precondition: q1 answered, q2 one pair, on q2.
  await p.getByRole('radio', { name: 'A Xin chào' }).click();
  await p.getByRole('button', { name: 'Câu sau ›' }).click();
  await p.getByRole('group', { name: 'Cột A' }).getByRole('button', { name: '你好' }).click();
  await p.getByRole('group', { name: 'Cột B' }).getByRole('button', { name: 'xin chào' }).click();
  await expect(p.getByText(/^Đã lưu lúc \d\d:\d\d:\d\d$/)).toBeVisible({ timeout: 10_000 });

  // 1. The left panel.
  const cards = panel(p).getByRole('heading', { level: 2 });
  await expect(cards).toHaveText(['Bài thi', 'Thời gian còn lại', 'Câu hỏi']);
  await expect(panel(p).getByText(name, { exact: true })).toBeVisible();
  await expect(panel(p).getByRole('timer', { name: 'Thời gian còn lại' })).toHaveText(/^\d{1,2}:\d\d(:\d\d)?$/);
  expect(await boardStates(panelBoard(p))).toEqual([
    'Câu 1 · đã hoàn thành',
    'Câu 2 · trả lời một phần [đang xem]',
    'Câu 3 · chưa trả lời',
  ]);
  await expect(panel(p).getByText('Đã trả lời 1/3 câu', { exact: true })).toBeVisible();
  await p.mouse.move(800, 400);
  await p.mouse.wheel(0, 1500);
  await p.waitForTimeout(300);
  await expect(panel(p).getByText(name, { exact: true })).toBeInViewport();
  await expect(panel(p).getByRole('timer')).toBeInViewport();
  await expect(panelBoard(p)).toBeInViewport();
  await evidence(p, 'TC-128', 1);

  // 2. Offline, answer question 3 (not saved): within 1 s number 3 done and "Đã trả lời 2/3 câu".
  await hv.ctx.setOffline(true);
  await panelBoard(p).getByRole('button', { name: /^Câu 3 · / }).click();
  await p.getByRole('textbox').fill('你好');
  await expect(panelBoard(p).getByRole('button', { name: 'Câu 3 · đã hoàn thành' })).toBeVisible({ timeout: 1_000 });
  await expect(panel(p).getByText('Đã trả lời 2/3 câu', { exact: true })).toBeVisible({ timeout: 1_000 });
  await evidence(p, 'TC-128', 2);
  await hv.ctx.setOffline(false);

  // 3. The 60-question exam: number 60.
  await p.getByRole('button', { name: 'Thoát', exact: true }).click();
  await p.getByRole('alertdialog', { name: 'Thoát bài thi?' }).getByRole('button', { name: 'Thoát' }).click();
  await expect(p).toHaveURL(/\/hv\/bai-thi$/);
  await card(p, n60).getByRole('button', { name: 'Vào thi' }).click();
  await p.getByRole('button', { name: 'Bắt đầu làm bài' }).click();
  const board = panelBoard(p);
  await expect(board).toBeVisible();
  expect(await board.evaluate((e) => e.scrollHeight > e.clientHeight && getComputedStyle(e).overflowY === 'auto'), 'the board scrolls in its card').toBe(true);
  await board.getByRole('button', { name: /^Câu 60 · / }).click();
  await expect(p.getByRole('heading', { name: 'Câu 60/60', exact: true })).toBeVisible();
  const b60 = board.getByRole('button', { name: /^Câu 60 · / });
  await expect(b60).toHaveAttribute('aria-current', 'step');
  const r = (await b60.boundingBox())!;
  const nb = (await board.boundingBox())!;
  expect(r.y >= nb.y - 1 && r.y + r.height <= nb.y + nb.height + 1, 'number 60 inside the visible part of the board').toBe(true);
  expect(await board.evaluate((e) => e.scrollTop)).toBeGreaterThan(0);
  // The name and the countdown are not pushed out.
  await expect(panel(p).getByText(n60, { exact: true })).toBeInViewport();
  await expect(panel(p).getByRole('timer')).toBeInViewport();
  await evidence(p, 'TC-128', 3);
});
