import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, openLucky, seedHv } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-4.1] TC-018 "Chọn số may mắn": 100 cells 1 → 100, left → right then top → bottom, none chosen', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await openLucky(page);
  await expect(page.getByRole('heading', { name: 'Chọn số may mắn' })).toBeVisible();
  const cells = await page.locator('.lucky-grid [data-n]').evaluateAll((els) =>
    els.map((e) => { const r = e.getBoundingClientRect(); return { n: Number((e as HTMLElement).dataset.n), x: r.x, y: r.y, sel: e.getAttribute('aria-selected'), st: (e as HTMLElement).dataset.state }; }),
  );
  expect(cells.map((c) => c.n)).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));
  for (let i = 1; i < cells.length; i++) {
    const a = cells[i - 1]!, b = cells[i]!;
    const sameRow = Math.abs(a.y - b.y) < 2;
    expect(sameRow ? b.x > a.x : b.y > a.y, `${a.n} → ${b.n}`).toBe(true);
  }
  expect(cells.filter((c) => c.sel === 'true' || c.st === 'chosen')).toEqual([]);
  await evidence(page, 'TC-018');
});
