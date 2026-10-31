/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API JSON */
import { expect, test } from '@playwright/test';
import {
  S05, S06, boardNo, classWithSets, evidence, gvPage, hvPage, mcqs, pagerOf, saveAnswers, set, setContent, shownCounts, start,
} from './helpers';

test('[005:AC-15.1] [005:AC-14.13] TC-076 the submit confirmation lists unfinished questions', async ({ browser }) => {
  const { page: gv } = await gvPage(browser);
  const d = await classWithSets(gv, [{ title: 'Bộ 10 câu', content: set(mcqs(10)) }]);
  const setId = d.sets[0]!;
  const saved = (await setContent(gv, d.les, setId)).questions;
  const { page } = await hvPage(browser, d.students[0]!);
  // 7 answered: questions 3, 6 and 9 left empty.
  await start(page, d.cls, setId);
  const answered = saved.filter((_: any, k: number) => ![2, 5, 8].includes(k));
  await saveAnswers(page, d.cls, setId, Object.fromEntries(answered.map((q: any) => [q.id, { optionIds: [q.options[0].id] }])), 0);
  await page.goto(S05(d.cls, setId));
  await page.getByRole('button', { name: 'Tiếp tục làm' }).click();
  const page2 = ['Câu 6/10', 'Câu 7/10', 'Câu 8/10', 'Câu 9/10', 'Câu 10/10'];
  const header = page.locator('[data-screen="S05"] .ex-learn__head');

  // 1. On page 2, "Nộp bài" in the header.
  await pagerOf(page).getByRole('button', { name: 'Trang 2', exact: true }).click();
  await expect(shownCounts(page)).toHaveText(page2);
  await header.getByRole('button', { name: 'Nộp bài', exact: true }).click();
  const dialog = page.getByRole('alertdialog');
  await expect(dialog).toContainText('3 câu chưa hoàn thành: 3, 6, 9');
  await expect(dialog.getByRole('button', { name: 'Nộp bài' })).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Làm tiếp' })).toBeVisible();
  await evidence(page, 'TC-076', 1);
  // 2. "Làm tiếp": the box closes, still page 2.
  await dialog.getByRole('button', { name: 'Làm tiếp' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(shownCounts(page)).toHaveText(page2);
  await expect(pagerOf(page).getByRole('button', { name: 'Trang 2', exact: true })).toHaveAttribute('aria-current', 'page');
  // 3. Answer the rest, "Nộp bài" under question 10.
  for (const n of [3, 6, 9]) {
    await boardNo(page, n).click();
    await page.getByRole('region', { name: `Câu ${n}`, exact: true }).getByRole('radio', { name: /^A\s*Đúng/ }).click();
  }
  await expect(shownCounts(page)).toHaveText(page2);
  await page.getByRole('button', { name: 'Nộp bài', exact: true }).last().click();
  await expect(dialog).toContainText('Bạn đã hoàn thành tất cả câu hỏi');
  await evidence(page, 'TC-076', 2);
  await dialog.getByRole('button', { name: 'Nộp bài' }).click();
  await expect(page).toHaveURL(new RegExp(`${S06(d.cls, setId)}$`));
});
