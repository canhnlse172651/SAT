import { expect, test } from '@playwright/test';
import { closeOpened, evidence, openLucky, seedHv } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-4.2] TC-019 10 columns from 768 px, 5 columns × 20 rows below', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await seedHv(browser, 2, { viewport: { width: 1280, height: 800 } });
  for (const w of [1280, 768, 767, 390]) {
    await page.setViewportSize({ width: w, height: 900 });
    await openLucky(page);
    const ys = await page.locator('.lucky-grid [data-n]').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().y)));
    const rows = new Map<number, number>();
    for (const y of ys) rows.set(y, (rows.get(y) ?? 0) + 1);
    const firstRow = ys.filter((y) => y === ys[0]).length;
    const cols = w >= 768 ? 10 : 5;
    expect(firstRow, `${w}px first row`).toBe(cols);
    expect(rows.size, `${w}px rows`).toBe(100 / cols);
    const first = await page.locator('.lucky-grid [role="row"]').first().locator('[lang="zh-Hans"]').allInnerTexts();
    expect(first).toEqual(cols === 10 ? ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'] : ['一', '二', '三', '四', '五']);
    await evidence(page, 'TC-019', w);
  }
});
