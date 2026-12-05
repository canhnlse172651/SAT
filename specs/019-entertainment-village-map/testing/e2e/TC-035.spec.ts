import { expect, test } from '@playwright/test';
import { PHONE, RUNNER, SMALL, closeOpened, newHv } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-8.4] TC-035 phones: chibi on top (30 – 50 % high), panel below, "Vào chơi" in view at 360×640', async ({ browser }) => {
  test.setTimeout(120000);
  for (const vp of [PHONE, SMALL]) {
    const { ctx, page } = await newHv(browser, { viewport: vp });
    await page.goto(RUNNER);
    await expect(page.getByRole('button', { name: 'Vào chơi' })).toBeVisible();
    const s = (await page.getByRole('region', { name: 'Nhân vật' }).boundingBox())!;
    const p = (await page.locator('.lobby__panel').boundingBox())!;
    console.log(`[TC-035] ${vp.width}: stage y ${s.y} h ${s.height} panel y ${p.y}`);
    expect(s.y + s.height).toBeLessThanOrEqual(p.y + 1);
    expect(s.height / vp.height).toBeGreaterThanOrEqual(0.3);
    expect(s.height / vp.height).toBeLessThanOrEqual(0.5);
    if (vp === SMALL) {
      const b = (await page.getByRole('button', { name: 'Vào chơi' }).boundingBox())!;
      expect(b.y + b.height, 'Vào chơi without scrolling').toBeLessThanOrEqual(vp.height);
      expect(await page.evaluate(() => scrollY)).toBe(0);
    }
    await ctx.close();
  }
});
