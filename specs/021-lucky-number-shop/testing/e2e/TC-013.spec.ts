import { expect, test } from '@playwright/test';
import { closeOpened, evidence, openLucky, seedHv, specNumbers } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-3.1] TC-013 the 100 cells match the §7 table "100 số may mắn", never 两', async ({ browser }) => {
  test.setTimeout(90_000);
  const table = specNumbers();
  expect(table.size).toBe(100);
  const { page } = await seedHv(browser, 2);
  await openLucky(page);
  const cells = await page.locator('.lucky-grid [data-n]').evaluateAll((els) =>
    els.map((e) => ({
      n: Number((e as HTMLElement).dataset.n),
      han: e.querySelector('.lucky-num__han')?.textContent?.trim() ?? '',
      py: e.querySelector('.lucky-num__py')?.textContent?.trim() ?? '',
      hanTop: e.querySelector('.lucky-num__han')!.getBoundingClientRect().top,
      pyTop: e.querySelector('.lucky-num__py')!.getBoundingClientRect().top,
    })),
  );
  expect(cells).toHaveLength(100);
  const wrong: string[] = [];
  for (const c of cells) {
    const [han, py] = table.get(c.n)!;
    if (c.han !== han || c.py !== py) wrong.push(`${c.n}: ${c.han} ${c.py} ≠ ${han} ${py}`);
    if (c.han.includes('两')) wrong.push(`${c.n} uses 两`);
    if (!(c.pyTop > c.hanTop)) wrong.push(`${c.n}: pinyin not under the Hanzi`);
  }
  expect(wrong).toEqual([]);
  await evidence(page, 'TC-013');
});
