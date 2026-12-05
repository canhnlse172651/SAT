import { expect, test } from '@playwright/test';
import { DESKTOP, FULL, closeOpened, evidence, openLucky, seedHv } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-4.3] TC-020 from 1024 px: grid left, a right column (draw, selection bar, "Vé của tôi", "Kết quả mới nhất"), full width', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  for (const vp of [DESKTOP, FULL]) {
    await page.setViewportSize(vp);
    await openLucky(page);
    const box = async (sel: string) => (await page.locator(sel).first().boundingBox())!;
    const grid = await box('.lucky-pick');
    const parts = { draw: await box('.lucky-draw'), bar: await box('.lucky-select'), mine: await box('.lucky-mine'), latest: await box('.lucky-latest') };
    for (const [k, b] of Object.entries(parts)) expect(b.x, `${k} right of the grid`).toBeGreaterThanOrEqual(grid.x + grid.width - 1);
    expect(grid.width / vp.width, 'grid ≥ 55 %').toBeGreaterThanOrEqual(0.55);
    const right = Math.max(...Object.values(parts).map((b) => b.x + b.width));
    expect((right - grid.x) / vp.width, 'grid + column ≥ 90 %').toBeGreaterThanOrEqual(0.9);
    console.log(vp.width, 'grid', (grid.width / vp.width).toFixed(3), 'span', ((right - grid.x) / vp.width).toFixed(3));
    await evidence(page, 'TC-020', vp.width);
  }
});
