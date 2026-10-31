import { expect, test } from '@playwright/test';
import { S05, b6, boardOf, classWithSets, evidence, gvPage, hvPage, shownCounts } from './helpers';

test('[005:AC-14.2] [005:AC-14.3] TC-069 a page of 5 questions and the question board', async ({ browser }) => {
  const { page: gv } = await gvPage(browser);
  const d = await classWithSets(gv, [{ title: 'Bộ B6', content: b6() }]);
  const { page } = await hvPage(browser, d.students[0]!);
  await page.goto(S05(d.cls, d.sets[0]!));
  await page.getByRole('button', { name: 'Bắt đầu làm' }).click();
  const board = boardOf(page);
  const no = (n: number, state: string) => board.getByRole('button', { name: `Câu ${n} · ${state}` });
  const marked = () => board.locator('[aria-current="true"]');

  // 1. Page 1: questions 1–5 one after the other in the set's order, "Câu 1/7" … "Câu 5/7"; board of 7, 1–5 marked.
  await expect(shownCounts(page)).toHaveText(['Câu 1/7', 'Câu 2/7', 'Câu 3/7', 'Câu 4/7', 'Câu 5/7']);
  for (const n of [1, 2, 3, 4, 5]) await expect(page.getByRole('region', { name: `Câu ${n}`, exact: true })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Câu 6', exact: true })).toHaveCount(0);
  const order = await page.locator('[data-q]').evaluateAll((xs) => xs.map((x) => (x as HTMLElement).dataset['q']));
  expect(order).toEqual(['0', '1', '2', '3', '4']);
  await expect(page.getByRole('region', { name: 'Câu 1', exact: true })).toContainText('你好 nǐ hǎo là gì?');
  await expect(page.getByRole('region', { name: 'Câu 5', exact: true })).toContainText('Sắp xếp thành câu');
  await expect(board.getByRole('button')).toHaveCount(7);
  await expect(marked()).toHaveText(['1', '2', '3', '4', '5']);

  // 2. Q1 fully, Q3 partly (1 of 2 blanks); AC-14.3 rules on Q4 (2 of 4 pairs → partial) and Q5 (every tile → complete).
  await page.getByRole('region', { name: 'Câu 1', exact: true }).getByRole('radio', { name: /^B\s*Xin chào/ }).click();
  await page.getByRole('textbox', { name: 'Câu 3 · chỗ trống 1' }).fill('是');
  const A = page.getByRole('group', { name: 'Cột A' }).getByRole('button');
  await A.nth(0).click();
  await page.getByRole('group', { name: 'Cột B' }).getByRole('button', { name: 'xin chào' }).click();
  const bank = page.getByRole('group', { name: 'Câu 5 · ngân hàng mảnh' });
  for (const t of ['我', '是', '越南', '人']) await bank.getByRole('button', { name: t, exact: true }).click();
  await expect(no(1, 'đã hoàn thành')).toBeVisible();
  await expect(no(2, 'chưa trả lời')).toBeVisible();
  await expect(no(3, 'trả lời một phần')).toBeVisible();
  await expect(no(4, 'trả lời một phần')).toBeVisible();
  await expect(no(5, 'đã hoàn thành')).toBeVisible();
  // The three states look different.
  const look = async (n: number) =>
    board.getByRole('button', { name: new RegExp(`^Câu ${n} · `) }).evaluate((b) => {
      const s = getComputedStyle(b);
      return `${s.backgroundColor}|${s.color}|${s.borderColor}`;
    });
  expect(new Set([await look(1), await look(2), await look(3)]).size).toBe(3);
  await evidence(page, 'TC-069', 1);

  // 3. Board → question 6: page 2 with "Câu 6/7" and "Câu 7/7" (the reading question with its sub-questions = 1), 6–7 marked.
  await no(6, 'chưa trả lời').click();
  await expect(shownCounts(page)).toHaveText(['Câu 6/7', 'Câu 7/7']);
  await expect(page.getByRole('region', { name: 'Câu 7.1', exact: true })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Câu 7.2', exact: true })).toBeVisible();
  await expect(marked()).toHaveText(['6', '7']);
  // Q7: 1 of 2 sub-questions → partial.
  await page.getByRole('region', { name: 'Câu 7.1', exact: true }).getByRole('radio', { name: /^B\s*Học sinh/ }).click();
  await expect(no(6, 'chưa trả lời')).toBeVisible();
  await expect(no(7, 'trả lời một phần')).toBeVisible();
  await evidence(page, 'TC-069', 2);
});
