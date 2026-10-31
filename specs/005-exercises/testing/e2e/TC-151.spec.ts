import { expect, test } from '@playwright/test';
import { S05, classWithSets, evidence, gvPage, hvPage, mcqs, pagerOf, set } from './helpers';

test('[005:AC-14.13] TC-151 "Nộp bài" in the header of every page and under the last question', async ({ browser }) => {
  const { page: gv } = await gvPage(browser);
  const d = await classWithSets(gv, [{ title: 'Bộ 12 câu', content: set(mcqs(12)) }]);
  const { page } = await hvPage(browser, d.students[0]!);
  await page.goto(S05(d.cls, d.sets[0]!));
  await page.getByRole('button', { name: 'Bắt đầu làm' }).click();
  await expect(page.getByText('Câu 1/12')).toBeVisible();
  const submits = page.getByRole('button', { name: 'Nộp bài', exact: true });
  const header = page.locator('[data-screen="S05"] .ex-learn__head');
  // (One answer, so that submitting asks for confirmation — AC-15.2.)
  await page.getByRole('region', { name: 'Câu 1', exact: true }).getByRole('radio', { name: /^A\s*Đúng/ }).click();

  // 1. Pages 1, 2: only the header one; page 3 (last): also one right under question 12.
  for (const p of [1, 2, 3]) {
    if (p > 1) await pagerOf(page).getByRole('button', { name: `Trang ${p}`, exact: true }).click();
    await expect(page.getByText(`Câu ${(p - 1) * 5 + 1}/12`)).toBeVisible();
    await expect(header.getByRole('button', { name: 'Nộp bài', exact: true })).toBeVisible();
    await expect(submits).toHaveCount(p === 3 ? 2 : 1);
  }
  const under = await page.evaluate(() => {
    const q12 = document.querySelector('[data-q="11"]')!;
    const btn = [...document.querySelectorAll('button')].filter((b) => b.textContent?.trim() === 'Nộp bài').at(-1)!;
    const qs = [...document.querySelectorAll('[data-q]')];
    // The button follows question 12 (the last question of the page) before the pager, nothing in between.
    return {
      last: qs[qs.length - 1] === q12,
      gap: Math.round(btn.getBoundingClientRect().top - q12.getBoundingClientRect().bottom),
      next: q12.parentElement!.nextElementSibling?.contains(btn) ?? false,
    };
  });
  expect(under.last).toBe(true);
  expect(under.next).toBe(true);
  expect(under.gap).toBeGreaterThanOrEqual(0);
  expect(under.gap).toBeLessThan(40);
  await evidence(page, 'TC-151', 1);

  // 2. The one under question 12 → confirmation; "Làm tiếp"; the header one → confirmation.
  const dialog = page.getByRole('alertdialog');
  await submits.last().click();
  await expect(dialog.getByRole('heading', { name: 'Nộp bài?' })).toBeVisible();
  await expect(dialog).toContainText('11 câu chưa hoàn thành');
  await dialog.getByRole('button', { name: 'Làm tiếp' }).click();
  await expect(dialog).toHaveCount(0);
  await header.getByRole('button', { name: 'Nộp bài', exact: true }).click();
  await expect(dialog.getByRole('heading', { name: 'Nộp bài?' })).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Nộp bài' })).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Làm tiếp' })).toBeVisible();
  await evidence(page, 'TC-151', 2);
});
