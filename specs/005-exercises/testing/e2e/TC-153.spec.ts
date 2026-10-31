import { expect, test } from '@playwright/test';
import { S06, S11, classWithSets, evidence, gvPage, hvPage, mcqs, pagerOf, set, setContent, start, submit } from './helpers';

test('[005:AC-16.2] TC-153 "Về trang bài" goes back to the S11 page holding the set', async ({ browser }) => {
  const { page: gv } = await gvPage(browser);
  const d = await classWithSets(
    gv,
    Array.from({ length: 12 }, (_, k) => ({ title: `Bộ ${k + 1}`, content: set(mcqs(1)) })),
  );
  const set12 = d.sets[11]!;
  const q = (await setContent(gv, d.les, set12)).questions[0];
  const { page } = await hvPage(browser, d.students[0]!);
  await start(page, d.cls, set12);
  expect((await submit(page, d.cls, set12, { [q.id]: { optionIds: [q.options[0].id] } })).status).toBeLessThan(300);
  const onPage2 = async () => {
    await expect(page).toHaveURL(new RegExp(`${S11(d.cls, d.les)}\\?tab=bai-tap`));
    await expect(page.getByRole('tab', { name: /^Bài tập/ })).toHaveAttribute('aria-selected', 'true');
    await expect(pagerOf(page).getByRole('button', { name: 'Trang 2', exact: true })).toHaveAttribute('aria-current', 'page');
    await expect(page.getByRole('link', { name: /Bộ 11/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /Bộ 12/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /Bộ 10\b/ })).toHaveCount(0);
  };

  // 1. S11 tab "Bài tập" → "Trang 2" → set 12 (S06).
  await page.goto(S11(d.cls, d.les));
  await page.getByRole('tab', { name: /^Bài tập/ }).click();
  await pagerOf(page).getByRole('button', { name: 'Trang 2', exact: true }).click();
  await page.getByRole('link', { name: /Bộ 12/ }).click();
  await expect(page).toHaveURL(new RegExp(`${S06(d.cls, set12)}$`));
  // 2. "Về trang bài": S11, tab "Bài tập", page 2 (sets 11–12), "Trang 2" marked.
  await page.getByRole('link', { name: 'Về trang bài' }).click();
  await onPage2();
  await evidence(page, 'TC-153', 1);
  // 3. S06 of set 12 opened from its address, "Về trang bài": the same.
  await page.goto(S06(d.cls, set12));
  await page.getByRole('link', { name: 'Về trang bài' }).click();
  await onPage2();
  await evidence(page, 'TC-153', 2);
});
