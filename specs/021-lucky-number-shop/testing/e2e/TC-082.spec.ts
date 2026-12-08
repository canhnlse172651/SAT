import { type Page, expect, test } from '@playwright/test';
import { buyApi, buyButton, cell, closeOpened, confirmBox, drawNow, evidence, newHv, openLucky, preset, wallet, winnersWith } from './helpers';

test.afterEach(closeOpened);

/** WCAG contrast of each visible text element under `sel` against its effective background. */
const contrasts = (page: Page, sel: string) =>
  page.evaluate((s) => {
    const rgb = (c: string) => (c.match(/[\d.]+/g) ?? []).map(Number);
    const L = (c: number[]) => {
      const [r, g, b] = c.slice(0, 3).map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    const bgOf = (e: Element | null): number[] => {
      for (let n = e; n; n = n.parentElement) {
        const c = rgb(getComputedStyle(n).backgroundColor);
        if (c.length >= 3 && (c[3] === undefined || c[3] > 0.5)) return c;
      }
      return [255, 255, 255];
    };
    const out: { text: string; ratio: number }[] = [];
    for (const root of document.querySelectorAll(s))
      for (const e of root.querySelectorAll('*')) {
        if (e.closest('.sr-only')) continue;
        const own = [...e.childNodes].some((c) => c.nodeType === 3 && c.textContent!.trim());
        if (!own || !(e as HTMLElement).offsetParent) continue;
        const f = L(rgb(getComputedStyle(e).color));
        const b = L(bgOf(e));
        out.push({ text: e.textContent!.trim().slice(0, 30), ratio: (Math.max(f, b) + 0.05) / (Math.min(f, b) + 0.05) });
      }
    return out;
  }, sel);

test('[021:NFR-8] TC-082 contrast ≥ 4,5:1, 100 readable names with lang, states recognisable without colour', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await wallet(page, 1000);
  expect((await buyApi(page, [1, 2])).status).toBe(201);
  await preset(page, winnersWith([1], [2]));
  await drawNow(page);
  await openLucky(page);
  expect((await buyApi(page, [5])).status).toBe(201);
  await page.reload();
  await openLucky(page);
  await cell(page, 3).click();
  // the cell's background fades in over --dur-1 (120 ms) while its text turns white at once: measure the settled state
  await page.mouse.move(0, 0);
  await page.waitForTimeout(400);
  // 1. contrast: grid (free, chosen, bought), selection bar, latest result, a box
  const low: { text: string; ratio: number }[] = [];
  for (const sel of ['.lucky-grid', '.lucky-select', '.lucky-latest', '.lucky-mine', '.lucky-draw']) low.push(...(await contrasts(page, sel)).filter((x) => x.ratio < 4.5));
  await buyButton(page).click();
  low.push(...(await contrasts(page, '[role="dialog"]')).filter((x) => x.ratio < 4.5));
  await confirmBox(page).getByRole('button', { name: 'Hủy' }).click();
  console.log('below 4.5:1', JSON.stringify(low.slice(0, 20)));
  // 2. the 100 names
  const names = await page.locator('.lucky-grid [data-n]').evaluateAll((els) =>
    els.map((e) => ({ n: (e as HTMLElement).dataset.n, name: (e.textContent ?? '').replace(/\s+,/g, ','), han: !!e.querySelector('[lang="zh-Hans"]'), py: !!e.querySelector('[lang^="zh-Latn"]') })),
  );
  const badNames = names.filter((x) => !x.name.startsWith(`Số ${x.n}, `) || !x.han || !x.py);
  expect(badNames).toEqual([]);
  // 3. without colour: chosen = check icon, bought = cart icon + dashed edge, Trúng / Trượt as words
  await page.addStyleTag({ content: 'html { filter: grayscale(1) !important; }' });
  await expect(cell(page, 3).locator('.lucky-cell__mark svg')).toBeVisible();
  await expect(cell(page, 5).locator('.lucky-cell__mark--bought svg')).toBeVisible();
  const dashed = await cell(page, 5).evaluate((e) => getComputedStyle(e).borderStyle + '|' + getComputedStyle(e).outlineStyle);
  console.log('bought edge', dashed);
  await expect(page.locator('.lucky-latest .lucky-chip__tag')).toHaveText([/Trúng$/, /Trượt$/]);
  await evidence(page, 'TC-082', 'grayscale');
  expect(low).toEqual([]);
});
