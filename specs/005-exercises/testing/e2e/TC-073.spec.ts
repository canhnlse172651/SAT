/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API JSON */
import { type Browser, type Page, expect, test } from '@playwright/test';
import {
  S05, boardNo, classWithSets, evidence, expectAtTop, gvPage, hvPage, match, mcq, order, pagerOf, saveItem, set, setContent,
  shownCounts,
} from './helpers';

const counts = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, k) => `Câu ${from + k}/14`);
/** Waits for the attempt save that follows the last action (answers / question viewed). */
const savedAfter = (page: Page) =>
  page.waitForResponse((r) => r.url().endsWith('/attempt') && r.request().method() === 'PUT' && r.ok());

test('[005:AC-14.7] [005:NFR-3] TC-073 resuming on another device opens the page of the last question viewed', async ({ browser }) => {
  const { page: gv } = await gvPage(browser);
  const mc = (p: string) => mcq(p, [{ text: 'Đúng', correct: true }, { text: 'Sai' }]);
  const qs = [
    mc('Câu một'),
    match('Nối', [['你好', 'xin chào'], ['谢谢', 'cảm ơn'], ['再见', 'tạm biệt']]),
    order('Sắp xếp', ['我', '是', '越南', '人']),
    ...Array.from({ length: 11 }, (_, k) => mc(`Câu số ${k + 4}`)),
  ];
  const d = await classWithSets(gv, [{ title: 'Bộ 14 câu', content: set(qs) }]);
  const setId = d.sets[0]!;
  const hv = d.students[0]!;
  /** A new browser context (another device / a new sign-in) on S05, "Tiếp tục làm". */
  const reopen = async (b: Browser) => {
    const s = await hvPage(b, hv);
    await s.page.goto(S05(d.cls, setId));
    await s.page.getByRole('button', { name: 'Tiếp tục làm' }).click();
    await expect(shownCounts(s.page).first()).toBeVisible();
    return s;
  };

  // 1. Start; 2 pairs on Q2, 2 tiles on Q3; "Trang sau"; answer Q8; close the browser.
  const one = await hvPage(browser, hv);
  const page = one.page;
  await page.goto(S05(d.cls, setId));
  await page.getByRole('button', { name: 'Bắt đầu làm' }).click();
  const colB = () => page.getByRole('group', { name: 'Cột B' }).getByRole('button');
  await expect(colB()).toHaveCount(3);
  const bOrder = (await colB().allTextContents()).map((t) => t.trim());
  const A = page.getByRole('group', { name: 'Cột A' }).getByRole('button');
  await A.nth(0).click();
  await page.getByRole('group', { name: 'Cột B' }).getByRole('button', { name: 'xin chào' }).click();
  await A.nth(1).click();
  await page.getByRole('group', { name: 'Cột B' }).getByRole('button', { name: 'cảm ơn' }).click();
  const bank = page.getByRole('group', { name: 'Câu 3 · ngân hàng mảnh' });
  const bankOrder = (await bank.getByRole('button').allTextContents()).map((t) => t.trim());
  await bank.getByRole('button', { name: '我', exact: true }).click();
  await bank.getByRole('button', { name: '是', exact: true }).click();
  await pagerOf(page).getByRole('button', { name: 'Trang sau' }).click();
  await expect(shownCounts(page)).toHaveText(counts(6, 10));
  let saved = savedAfter(page);
  await page.getByRole('region', { name: 'Câu 8', exact: true }).getByRole('radio', { name: /^A\s*Đúng/ }).click();
  await saved;
  await expect(page.getByRole('status').filter({ hasText: /^Đã lưu$/ })).toBeVisible();
  await evidence(page, 'TC-073', 1);
  await one.ctx.close();

  // 2. New context, S05, "Tiếp tục làm": page 2, Q8 at the top; every saved answer is back (pairs, tiles, shuffled order).
  const two = await reopen(browser);
  const p2 = two.page;
  await expect(shownCounts(p2)).toHaveText(counts(6, 10));
  await expectAtTop(p2, 8);
  await expect(p2.getByRole('region', { name: 'Câu 8', exact: true }).getByRole('radio', { name: /^A\s*Đúng/ })).toBeChecked();
  await evidence(p2, 'TC-073', 2);
  await pagerOf(p2).getByRole('button', { name: 'Trang 1', exact: true }).click();
  const b2 = (await p2.getByRole('group', { name: 'Cột B' }).getByRole('button').allTextContents()).map((t) => t.replace(/^\d+/, '').trim());
  expect(b2).toEqual(bOrder);
  await expect(p2.getByRole('button', { name: '你好 · cặp 1' })).toBeVisible();
  await expect(p2.getByRole('button', { name: 'cảm ơn · cặp 2' })).toBeVisible();
  const line = p2.getByRole('group', { name: 'Câu 3 · dòng trả lời' });
  expect((await line.getByRole('button').allTextContents()).map((t) => t.trim())).toEqual(['我', '是']);
  const rest = (await p2.getByRole('group', { name: 'Câu 3 · ngân hàng mảnh' }).getByRole('button').allTextContents()).map((t) => t.trim());
  expect(rest).toEqual(bankOrder.filter((t) => t !== '我' && t !== '是'));

  // 3. Board → question 12; close; reopen: page 3 with Q12 at the top (or the page scrolled to its end — Q12 is near it).
  saved = savedAfter(p2);
  await boardNo(p2, 12).click();
  await expect(shownCounts(p2)).toHaveText(counts(11, 14));
  await saved;
  await two.ctx.close();
  const three = await reopen(browser);
  await expect(shownCounts(three.page)).toHaveText(counts(11, 14));
  await expectAtTop(three.page, 12, { orEnd: true });
  await evidence(three.page, 'TC-073', 3);

  // 4. "Trang trước" (to page 2); close; reopen: page 2 with Q6 at the top.
  saved = savedAfter(three.page);
  await pagerOf(three.page).getByRole('button', { name: 'Trang trước' }).click();
  await expect(shownCounts(three.page)).toHaveText(counts(6, 10));
  await saved;
  await three.ctx.close();
  const four = await reopen(browser);
  await expect(shownCounts(four.page)).toHaveText(counts(6, 10));
  await expectAtTop(four.page, 6);
  await evidence(four.page, 'TC-073', 4);
  await four.ctx.close();

  // 5. The GV removes question 6 (no submission yet); reopen: page 1.
  const content = await setContent(gv, d.les, setId);
  const r = await saveItem(gv, d.les, setId, 'Bộ 14 câu', { ...content, questions: content.questions.filter((_: any, k: number) => k !== 5) });
  expect(r.status, JSON.stringify(r.body)).toBe(200);
  const five = await reopen(browser);
  await expect(shownCounts(five.page)).toHaveText(['Câu 1/13', 'Câu 2/13', 'Câu 3/13', 'Câu 4/13', 'Câu 5/13']);
  await expect(pagerOf(five.page).getByRole('button', { name: 'Trang 1', exact: true })).toHaveAttribute('aria-current', 'page');
  await evidence(five.page, 'TC-073', 5);
});
