/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API JSON */
import { expect, test } from '@playwright/test';
import {
  S05, S06, classWithSets, ddmm, evidence, expectAtTop, gvPage, hvPage, mcqs, pagerItems, pagerOf, set, setContent, start, submit, vnToday,
} from './helpers';

test('[005:AC-16.7] [005:AC-16.2] TC-152 S06 in pages of 5 with its header on every page', async ({ browser }) => {
  const { page: gv } = await gvPage(browser);
  // Deadline yesterday → the submission is late.
  const due = vnToday(-1);
  const d = await classWithSets(gv, [{ title: 'Bộ 12 câu', content: set(mcqs(12, true)), deadline: due }]);
  const setId = d.sets[0]!;
  const saved = (await setContent(gv, d.les, setId)).questions;
  const { page } = await hvPage(browser, d.students[0]!);
  await start(page, d.cls, setId);
  // 8 right (Q1–Q8), the rest unanswered → 8 / 12 điểm (67%).
  const answers = Object.fromEntries(saved.slice(0, 8).map((q: any) => [q.id, { optionIds: [q.options[0].id] }]));
  expect((await submit(page, d.cls, setId, answers)).status).toBeLessThan(300);

  // 1. "Xem lại bài làm" (from S05): page 1 = Q1–Q5.
  await page.goto(S05(d.cls, setId));
  await page.getByRole('link', { name: 'Xem lại bài làm' }).click();
  await expect(page).toHaveURL(new RegExp(`${S06(d.cls, setId)}$`));
  const rows = page.locator('[data-screen="S06"] > ol.ex-review__rows > li.ex-review__row');
  const heads = () => rows.locator('.ex-review__head').allTextContents();
  const nums = async () => (await heads()).map((h) => Number(/^Câu (\d+)/.exec(h.trim())?.[1]));
  const header = async () => {
    await expect(page.getByRole('heading', { level: 1, name: 'Bộ 12 câu' })).toBeVisible();
    await expect(page.getByText(/^nộp lúc \d\d\/\d\d\/\d{4} \d\d:\d\d$/)).toBeVisible();
    await expect(page.getByText(`Nộp muộn sau hạn 23:59 ${ddmm(due)}/${due.slice(0, 4)}`, { exact: false })).toBeVisible();
    await expect(page.getByText('8 / 12 điểm (67%)', { exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Về trang bài' })).toBeVisible();
  };
  const pagerUnderRows = () =>
    page.evaluate(() => {
      const ol = document.querySelector('[data-screen="S06"] > ol.ex-review__rows')!;
      return ol.nextElementSibling?.getAttribute('aria-label') ?? '';
    });
  await expect.poll(nums).toEqual([1, 2, 3, 4, 5]);
  await header();
  expect(await pagerUnderRows()).toBe('Phân trang');
  expect(await pagerItems(page)).toEqual(['Trang trước!', 'Trang 1*', 'Trang 2', 'Trang 3', 'Trang sau']);
  await expect(page.getByText(/^Giải thích:/)).toHaveCount(5);
  await evidence(page, 'TC-152', 1);

  // 2. "Trang sau": Q6–Q10 (same page as on S05), Q6 at the top of the content area.
  await pagerOf(page).getByRole('button', { name: 'Trang sau' }).click();
  await expect.poll(nums).toEqual([6, 7, 8, 9, 10]);
  await header();
  expect(await pagerUnderRows()).toBe('Phân trang');
  await expectAtTop(page, 6);
  await evidence(page, 'TC-152', 2);

  // 3. "Trang 3": Q11–Q12.
  await pagerOf(page).getByRole('button', { name: 'Trang 3', exact: true }).click();
  await expect.poll(nums).toEqual([11, 12]);
  await header();
  expect(await pagerUnderRows()).toBe('Phân trang');
  expect(await pagerItems(page)).toEqual(['Trang trước', 'Trang 1', 'Trang 2', 'Trang 3*', 'Trang sau!']);
  await evidence(page, 'TC-152', 3);
});
