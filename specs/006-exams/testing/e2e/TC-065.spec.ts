import { expect, test } from '@playwright/test';
import {
  boardStates,
  evidence,
  freshStudents,
  gvPage,
  hvPage,
  newClass,
  openBoard,
  panelBoard,
  posButton,
  scheduledExam,
  startOnScreen,
  uid,
} from './helpers';

// V26-4 / V26-7: below 1024 px the board is a popup opened from "Câu <n>/<tổng>" (AC-9.9); from 1024 px it is the
// "Câu hỏi" card of the left panel (AC-9.14).
test('[006:AC-9.2] TC-065 one question at a time, the board shows done / partial / unanswered, no key', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const [h] = await freshStudents(page, 1);
  const A = await newClass(page, [h!]);
  const name = `TC-065 ${uid()}`;
  await scheduledExam(page, { name, classIds: [A.id] });
  const hv = await hvPage(browser, h!);
  const p = hv.page;
  await startOnScreen(p, name);
  const noKey = async () =>
    expect(p.getByText(/Đáp án đúng|Giải thích|你好 = xin chào|Đúng một phần|^Sai$|^Đúng$/)).toHaveCount(0);

  // 1. Answer question 1.
  await expect(posButton(p)).toHaveText('Câu 1/3');
  await expect(p.getByRole('region', { name: 'Câu 1' })).toBeVisible();
  await expect(p.getByRole('region', { name: /^Câu [23]$/ })).toHaveCount(0);
  await p.getByRole('radio', { name: 'A Xin chào' }).click();
  await noKey();
  // 2. Question 2: one pair matched.
  await p.getByRole('button', { name: 'Câu sau ›' }).click();
  await expect(posButton(p)).toHaveText('Câu 2/3');
  await p.getByRole('group', { name: 'Cột A' }).getByRole('button', { name: '你好' }).click();
  await p.getByRole('group', { name: 'Cột B' }).getByRole('button', { name: 'xin chào' }).click();
  await noKey();
  // 3. "Câu trước", "Câu sau", then "Câu 2/3" → number 3 on the board.
  await p.getByRole('button', { name: '‹ Câu trước' }).click();
  await expect(posButton(p)).toHaveText('Câu 1/3');
  await expect(p.getByRole('region', { name: 'Câu 1' })).toBeVisible();
  await p.getByRole('button', { name: 'Câu sau ›' }).click();
  await expect(posButton(p)).toHaveText('Câu 2/3');
  const board = await openBoard(p);
  expect(await boardStates(board)).toEqual([
    'Câu 1 · đã hoàn thành',
    'Câu 2 · trả lời một phần [đang xem]',
    'Câu 3 · chưa trả lời',
  ]);
  await board.getByRole('button', { name: /^Câu 3 · / }).click();
  await expect(posButton(p)).toHaveText('Câu 3/3');
  await expect(p.getByRole('region', { name: 'Câu 3' })).toBeVisible();
  await expect(p.getByRole('region', { name: /^Câu [12]$/ })).toHaveCount(0);
  await noKey();
  await evidence(p, 'TC-065', 1);

  // 1280 px: number 3 in the "Câu hỏi" card of the left panel.
  await p.setViewportSize({ width: 1280, height: 800 });
  const left = panelBoard(p);
  await left.getByRole('button', { name: /^Câu 1 · / }).click();
  await expect(p.getByRole('heading', { name: 'Câu 1/3', exact: true })).toBeVisible();
  await noKey();
  await left.getByRole('button', { name: /^Câu 3 · / }).click();
  await expect(p.getByRole('heading', { name: 'Câu 3/3', exact: true })).toBeVisible();
  await expect(p.getByRole('region', { name: 'Câu 3' })).toBeVisible();
  await expect(p.getByRole('region', { name: /^Câu [12]$/ })).toHaveCount(0);
  expect(await boardStates(left)).toEqual([
    'Câu 1 · đã hoàn thành',
    'Câu 2 · trả lời một phần',
    'Câu 3 · chưa trả lời [đang xem]',
  ]);
  await noKey();
  await evidence(p, 'TC-065', 2);
});
