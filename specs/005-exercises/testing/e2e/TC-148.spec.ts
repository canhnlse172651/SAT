import { expect, test } from '@playwright/test';
import { S05, boardNo, boardOf, classWithSets, evidence, gvPage, hvPage, mcqs, pagerItems, pagerOf, set, shownCounts } from './helpers';

test('[005:AC-14.10] TC-148 the pager under the questions: none for 5, numbers and ellipses for 30', async ({ browser }) => {
  const { page: gv } = await gvPage(browser);
  const d = await classWithSets(gv, [
    { title: 'S5', content: set(mcqs(5)) },
    { title: 'S6', content: set(mcqs(6)) },
    { title: 'S30', content: set(mcqs(30)) },
  ]);
  const { page } = await hvPage(browser, d.students[0]!);
  const open = async (k: number, total: number) => {
    await page.goto(S05(d.cls, d.sets[k]!));
    await page.getByRole('button', { name: 'Bắt đầu làm' }).click();
    await expect(page.getByText(`Câu 1/${total}`)).toBeVisible();
  };

  // 1. S5: one page, no pager.
  await open(0, 5);
  await expect(shownCounts(page)).toHaveText(['Câu 1/5', 'Câu 2/5', 'Câu 3/5', 'Câu 4/5', 'Câu 5/5']);
  await expect(pagerOf(page)).toHaveCount(0);
  await evidence(page, 'TC-148', 1);

  // 2. S6: right under question 5 — "Trang trước" (disabled), "Trang 1" (current), "Trang 2", "Trang sau".
  await open(1, 6);
  await expect(shownCounts(page)).toHaveText(['Câu 1/6', 'Câu 2/6', 'Câu 3/6', 'Câu 4/6', 'Câu 5/6']);
  expect(await pagerItems(page)).toEqual(['Trang trước!', 'Trang 1*', 'Trang 2', 'Trang sau']);
  const under = await page.evaluate(() => {
    const qs = [...document.querySelectorAll('[data-q]')];
    const last = qs[qs.length - 1]!.getBoundingClientRect();
    const nav = document.querySelector('nav[aria-label="Phân trang"]')!;
    // Nothing between the last question and the pager.
    return { gap: Math.round(nav.getBoundingClientRect().top - last.bottom), next: qs[qs.length - 1]!.parentElement!.nextElementSibling === nav };
  });
  expect(under.next).toBe(true);
  expect(under.gap).toBeLessThan(40);
  await evidence(page, 'TC-148', 2);

  // 3. S30.
  await open(2, 30);
  expect(await pagerItems(page)).toEqual(['Trang trước!', 'Trang 1*', 'Trang 2', '…', 'Trang 6', 'Trang sau']);
  const marked = () => boardOf(page).locator('[aria-current="true"]');
  await expect(marked()).toHaveText(['1', '2', '3', '4', '5']);
  await pagerOf(page).getByRole('button', { name: 'Trang 2', exact: true }).click();
  await expect(page.getByText('Câu 6/30')).toBeVisible();
  expect(await pagerItems(page)).toEqual(['Trang trước', 'Trang 1', 'Trang 2*', 'Trang 3', '…', 'Trang 6', 'Trang sau']);
  await expect(marked()).toHaveText(['6', '7', '8', '9', '10']);
  await boardNo(page, 16).click();
  await expect(page.getByText('Câu 16/30')).toBeVisible();
  expect(await pagerItems(page)).toEqual(['Trang trước', 'Trang 1', '…', 'Trang 3', 'Trang 4*', 'Trang 5', 'Trang 6', 'Trang sau']);
  await expect(marked()).toHaveText(['16', '17', '18', '19', '20']);
  await pagerOf(page).getByRole('button', { name: 'Trang 6', exact: true }).click();
  await expect(page.getByText('Câu 26/30')).toBeVisible();
  expect(await pagerItems(page)).toEqual(['Trang trước', 'Trang 1', '…', 'Trang 5', 'Trang 6*', 'Trang sau!']);
  await expect(marked()).toHaveText(['26', '27', '28', '29', '30']);
  await evidence(page, 'TC-148', 3);
});
