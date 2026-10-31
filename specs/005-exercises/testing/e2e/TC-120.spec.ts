import { type Page, expect, test } from '@playwright/test';
import { loginAs } from '../../../../tests/e2e/fixtures';
import {
  ORIGIN, S05, S06, T09, T14, T21, b6, boardNo, classWithSets, evidence, pagerItems, pagerOf, setContent, shownCounts,
} from './helpers';

const AXE = 'https://cdnjs.cloudflare.com/ajax/libs/axe-core/4.10.2/axe.min.js';

/** axe-core WCAG 2.x A / AA rules on the current page: the violations (id + count). */
async function axe(page: Page): Promise<string[]> {
  await page.addScriptTag({ url: AXE });
  return page.evaluate(async () => {
    const w = window as unknown as { axe: { run: (c: unknown, o: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } };
    const r = await w.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
    return r.violations.map((v) => `${v.id} ×${v.nodes.length} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`);
  });
}
/** Tab until the element is focused (at most `max` presses). */
async function tabTo(page: Page, locator: ReturnType<Page['getByRole']>, max = 60, key = 'Tab') {
  for (let k = 0; k < max; k++) {
    if (await locator.evaluate((el) => el === document.activeElement).catch(() => false)) return;
    await page.keyboard.press(key);
  }
  throw new Error('not reachable with Tab');
}
/** Tab forward, else back with Shift+Tab. */
async function reach(page: Page, locator: ReturnType<Page['getByRole']>) {
  try {
    await tabTo(page, locator, 40);
  } catch {
    await tabTo(page, locator, 80, 'Shift+Tab');
  }
}
/** The `data-q` index of the focused question, else the name of what has the focus. */
const focused = (page: Page) =>
  page.evaluate(() => {
    const a = document.activeElement as HTMLElement | null;
    return a?.dataset['q'] !== undefined ? `question ${Number(a.dataset['q']) + 1}` : `${a?.tagName} "${a?.getAttribute('aria-label') ?? a?.textContent?.trim()}"`;
  });

test('[005:NFR-7] TC-120 keyboard only, and no WCAG A / AA violation', async ({ browser }) => {
  test.setTimeout(180_000);
  // The app's CSP (script-src 'self') would block the axe script: the test contexts bypass it.
  const gvCtx = await browser.newContext({ viewport: { width: 1280, height: 800 }, baseURL: ORIGIN, bypassCSP: true });
  const gv = await gvCtx.newPage();
  await loginAs(gv, 'GV');
  const d = await classWithSets(gv, [{ title: 'Bộ B6', content: b6() }]);
  const setId = d.sets[0]!;
  const hvCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, baseURL: ORIGIN, bypassCSP: true });
  const page = await hvCtx.newPage();
  expect((await page.request.post('/api/dev/session', { data: { role: 'HV', userId: d.students[0] }, headers: { Origin: ORIGIN } })).status()).toBe(201);

  // 1. The whole B6 set with the keyboard on S05.
  await page.goto(S05(d.cls, setId));
  await tabTo(page, page.getByRole('button', { name: 'Bắt đầu làm' }));
  await page.keyboard.press('Enter');
  await expect(page.getByText('Câu 1/7')).toBeVisible();
  const soft = expect.configure({ soft: true });
  // Page 1 = questions 1–5. Q1 radio: Tab to the first option, arrow to B.
  await tabTo(page, page.getByRole('radio').first());
  await page.keyboard.press('ArrowDown');
  await reach(page, page.getByRole('region', { name: 'Câu 2', exact: true }).getByRole('radio').first());
  await page.keyboard.press('Space');
  await reach(page, page.getByRole('textbox', { name: 'Câu 3 · chỗ trống 1' }));
  await page.keyboard.type('是');
  await page.keyboard.press('Tab');
  await page.keyboard.type('人');
  for (const [a, b] of [['你好', 'xin chào'], ['谢谢', 'cảm ơn']]) {
    await reach(page, page.getByRole('group', { name: 'Cột A' }).getByRole('button', { name: a }));
    await page.keyboard.press('Enter');
    await reach(page, page.getByRole('group', { name: 'Cột B' }).getByRole('button', { name: b }));
    await page.keyboard.press('Enter');
  }
  for (const t of ['我', '是', '越南', '人']) {
    await reach(page, page.getByRole('group', { name: 'Câu 5 · ngân hàng mảnh' }).getByRole('button', { name: t, exact: true }));
    await page.keyboard.press('Enter');
  }
  // The pager: named buttons, the current page announced (aria-current="page").
  expect(await pagerItems(page)).toEqual(['Trang trước!', 'Trang 1*', 'Trang 2', 'Trang sau']);
  const violations: Record<string, string[]> = {};
  violations['S05'] = await axe(page);
  // "Trang sau" with the keyboard: page 2, the focus on its first question (question 6).
  await reach(page, pagerOf(page).getByRole('button', { name: 'Trang sau' }));
  await page.keyboard.press('Enter');
  await expect(shownCounts(page)).toHaveText(['Câu 6/7', 'Câu 7/7']);
  await soft.poll(() => focused(page), { timeout: 2_000 }).toBe('question 6');
  await reach(page, page.getByRole('textbox', { name: 'Câu 6 · chữ Hán' }));
  await page.keyboard.type('你好');
  await reach(page, page.getByRole('region', { name: 'Câu 7.1', exact: true }).getByRole('radio').first());
  await page.keyboard.press('Space');
  await reach(page, page.getByRole('textbox', { name: 'Câu 7.2 · chỗ trống 1' }));
  await page.keyboard.type('明');
  violations['S05 trang 2'] = await axe(page);
  // A page number with the keyboard: page 1, the focus on question 1.
  await reach(page, pagerOf(page).getByRole('button', { name: 'Trang 1', exact: true }));
  await page.keyboard.press('Enter');
  await expect(shownCounts(page)).toHaveText(['Câu 1/7', 'Câu 2/7', 'Câu 3/7', 'Câu 4/7', 'Câu 5/7']);
  await expect(pagerOf(page).getByRole('button', { name: 'Trang 1', exact: true })).toHaveAttribute('aria-current', 'page');
  await soft.poll(() => focused(page), { timeout: 2_000 }).toBe('question 1');
  // The question board with the keyboard: question 7 → page 2.
  await reach(page, boardNo(page, 7));
  await page.keyboard.press('Enter');
  await expect(shownCounts(page)).toHaveText(['Câu 6/7', 'Câu 7/7']);
  await reach(page, page.locator('[data-screen="S05"] .ex-learn__head').getByRole('button', { name: 'Nộp bài', exact: true }));
  await page.keyboard.press('Enter');
  await expect(page.getByRole('alertdialog')).toBeVisible();
  await tabTo(page, page.getByRole('alertdialog').getByRole('button', { name: 'Nộp bài' }), 10);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`${S06(d.cls, setId)}$`));
  await expect(page.getByText('Từng câu · đáp án và giải thích')).toBeVisible();
  await evidence(page, 'TC-120', 1);
  violations['S06'] = await axe(page);

  // T21 with the keyboard: open the set from the list, answer question 1, "Trang sau".
  await gv.goto(T21(d.cur, d.les));
  await tabTo(gv, gv.getByRole('tab', { name: /^Bài học/ }));
  await gv.keyboard.press('ArrowRight');
  await expect(gv.getByRole('tab', { name: /^Bài tập/ })).toHaveAttribute('aria-selected', 'true');
  await tabTo(gv, gv.getByRole('tabpanel').getByRole('button', { name: /Bộ B6/ }), 40);
  await gv.keyboard.press('Enter');
  await tabTo(gv, gv.getByRole('region', { name: 'Câu 1', exact: true }).getByRole('radio').first(), 80);
  await gv.keyboard.press('ArrowDown');
  await expect(gv.getByRole('region', { name: 'Câu 1', exact: true }).getByRole('radio').nth(1)).toBeChecked();
  await reach(gv, pagerOf(gv).getByRole('button', { name: 'Trang sau' }));
  await gv.keyboard.press('Enter');
  await expect(shownCounts(gv)).toHaveText(['Câu 6/7', 'Câu 7/7']);
  await soft.poll(() => focused(gv), { timeout: 2_000 }).toBe('question 6');
  // 2. T09 with the keyboard: edit the title, save.
  await gv.goto(T09(d.cur, d.les));
  const title = gv.getByRole('region', { name: 'Bộ bài tập 1', exact: true }).getByLabel('Tiêu đề', { exact: true });
  await tabTo(gv, title, 80);
  await gv.keyboard.press('End');
  await gv.keyboard.type(' (bàn phím)');
  // The block's save button sits above its title: back with Shift+Tab.
  await tabTo(gv, gv.getByRole('region', { name: 'Bộ bài tập 1', exact: true }).getByRole('button', { name: 'Lưu thay đổi' }), 30, 'Shift+Tab');
  await gv.keyboard.press('Enter');
  await expect(gv.getByText(/^Đã lưu lúc/).first()).toBeVisible();
  await evidence(gv, 'TC-120', 2);
  violations['T09'] = await axe(gv);
  await gv.goto(T14(d.cls, d.students[0]!, setId));
  await expect(gv.getByRole('heading', { name: 'Xem bài nộp' })).toBeVisible();
  violations['T14'] = await axe(gv);
  void setContent;
  // 3. axe on S05, S06, T09, T14.
  console.log(`TC-120 axe: ${JSON.stringify(violations)}`);
  expect(violations).toEqual({ S05: [], 'S05 trang 2': [], S06: [], T09: [], T14: [] });
});
