import { expect, test } from '@playwright/test';
import { S05, boardNo, classWithSets, evidence, expectAtTop, gvPage, hvPage, mcqs, set, shownCounts } from './helpers';

test('[005:AC-14.12] TC-150 the question board opens the page of the question and brings it to the top', async ({ browser }) => {
  const { page: gv } = await gvPage(browser);
  const d = await classWithSets(gv, [{ title: 'Bộ 12 câu', content: set(mcqs(12)) }]);
  const { page } = await hvPage(browser, d.students[0]!);
  await page.goto(S05(d.cls, d.sets[0]!));
  await page.getByRole('button', { name: 'Bắt đầu làm' }).click();
  await expect(page.getByText('Câu 1/12')).toBeVisible();
  const page2 = ['Câu 6/12', 'Câu 7/12', 'Câu 8/12', 'Câu 9/12', 'Câu 10/12'];

  // 1. Question 9: page 2, question 9 at the top (or the page scrolled to its end when Q9 is too close to it).
  await boardNo(page, 9).click();
  await expect(shownCounts(page)).toHaveText(page2);
  await expectAtTop(page, 9, { orEnd: true });
  await evidence(page, 'TC-150', 1);
  // 2. Question 7: still page 2, question 7 at the top.
  await boardNo(page, 7).click();
  await expect(shownCounts(page)).toHaveText(page2);
  await expectAtTop(page, 7);
  await evidence(page, 'TC-150', 2);
  // 3. Question 2: page 1, question 2 at the top.
  await boardNo(page, 2).click();
  await expect(shownCounts(page)).toHaveText(['Câu 1/12', 'Câu 2/12', 'Câu 3/12', 'Câu 4/12', 'Câu 5/12']);
  await expectAtTop(page, 2);
  await evidence(page, 'TC-150', 3);
});
