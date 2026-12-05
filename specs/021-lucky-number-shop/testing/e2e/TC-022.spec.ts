import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, evidence, openLucky, seedHv } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-4.5] TC-022 at 390 px one column: draw, "Kết quả mới nhất", grid, "Vé của tôi", "Lịch sử quay số" / "Cách chơi"', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await seedHv(browser, 2, { viewport: PHONE });
  await openLucky(page);
  const top = async (sel: string) => page.locator(sel).first().evaluate((e) => e.getBoundingClientRect().top + (document.scrollingElement?.scrollTop ?? 0));
  const order = [
    await top('.lucky-draw'),
    await top('.lucky-latest'),
    await top('.lucky-pick'),
    await top('.lucky-mine'),
    await top('.lucky-main button:has-text("Lịch sử quay số")'),
  ];
  const cach = await top('.lucky-main button:has-text("Cách chơi")');
  for (let i = 1; i < order.length; i++) expect(order[i]!, `part ${i}`).toBeGreaterThan(order[i - 1]!);
  expect(cach).toBeGreaterThanOrEqual(order[3]!);
  // one column
  const xs = await Promise.all(['.lucky-draw', '.lucky-latest', '.lucky-pick', '.lucky-mine'].map((s) => page.locator(s).evaluate((e) => Math.round(e.getBoundingClientRect().x))));
  expect(new Set(xs).size).toBe(1);
  await evidence(page, 'TC-022', 1, true);
});
