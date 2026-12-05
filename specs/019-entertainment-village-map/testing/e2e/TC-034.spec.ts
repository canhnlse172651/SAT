import { expect, test } from '@playwright/test';
import { FULL, HD, RUNNER, closeOpened, newHv } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-8.3] TC-034 wide windows: chibi left, panel right, 40 – 60 % each, ≥ 90 % together', async ({ browser }) => {
  test.setTimeout(120000);
  for (const vp of [HD, FULL]) {
    const { ctx, page } = await newHv(browser, { viewport: vp });
    await page.goto(RUNNER);
    await expect(page.getByRole('button', { name: 'Vào chơi' })).toBeVisible();
    const s = (await page.getByRole('region', { name: 'Nhân vật' }).boundingBox())!;
    const p = (await page.locator('.lobby__panel').boundingBox())!;
    console.log(`[TC-034] ${vp.width}: stage ${s.x},${s.width} panel ${p.x},${p.width}`);
    expect(s.x + s.width).toBeLessThanOrEqual(p.x + 1);
    for (const w of [s.width, p.width]) {
      expect(w / vp.width).toBeGreaterThanOrEqual(0.4);
      expect(w / vp.width).toBeLessThanOrEqual(0.6);
    }
    expect((s.width + p.width) / vp.width).toBeGreaterThanOrEqual(0.9);
    await ctx.close();
  }
});
