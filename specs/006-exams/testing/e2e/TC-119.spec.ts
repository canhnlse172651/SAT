import { expect, test } from '@playwright/test';
import { boardStates, evidence, freshStudents, gvPage, hvPage, newClass, openBoard, posButton, scheduledExam, startOnScreen, uid } from './helpers';

test('[006:AC-9.9] TC-119 390 px: "Câu n/3" opens the board; a number moves and closes it; Esc / tap outside close without moving', async ({
  browser,
}) => {
  const { page } = await gvPage(browser);
  const [h] = await freshStudents(page, 1);
  const A = await newClass(page, [h!]);
  const name = `TC-119 ${uid()}`;
  await scheduledExam(page, { name, classIds: [A.id] });
  const hv = await hvPage(browser, h!);
  const p = hv.page;
  await startOnScreen(p, name);
  // Precondition: q1 answered, q2 one pair matched, on q2.
  await p.getByRole('radio', { name: 'A Xin chào' }).click();
  await p.getByRole('button', { name: 'Câu sau ›' }).click();
  await p.getByRole('group', { name: 'Cột A' }).getByRole('button', { name: '你好' }).click();
  await p.getByRole('group', { name: 'Cột B' }).getByRole('button', { name: 'xin chào' }).click();
  const dialog = p.getByRole('dialog', { name: 'Bảng số câu' });

  // 1. "Câu 2/3".
  await expect(posButton(p)).toHaveText('Câu 2/3');
  const board = await openBoard(p);
  expect(await boardStates(board)).toEqual([
    'Câu 1 · đã hoàn thành',
    'Câu 2 · trả lời một phần [đang xem]',
    'Câu 3 · chưa trả lời',
  ]);
  await evidence(p, 'TC-119', 1);
  // 2. Number 3.
  await board.getByRole('button', { name: /^Câu 3 · / }).click();
  await expect(dialog).toHaveCount(0);
  await expect(p.getByRole('region', { name: 'Câu 3' })).toBeVisible();
  await expect(posButton(p)).toHaveText('Câu 3/3');
  // 3. Open again, Esc.
  await openBoard(p);
  await p.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(posButton(p)).toHaveText('Câu 3/3');
  await expect(p.getByRole('region', { name: 'Câu 3' })).toBeVisible();
  // 4. Open again, tap outside the board.
  await openBoard(p);
  const box = (await dialog.boundingBox())!;
  expect(box.y).toBeGreaterThan(60);
  await p.mouse.click(195, box.y / 2);
  await expect(dialog).toHaveCount(0);
  await expect(posButton(p)).toHaveText('Câu 3/3');
  await expect(p.getByRole('region', { name: 'Câu 3' })).toBeVisible();
  await evidence(p, 'TC-119', 2);
});
