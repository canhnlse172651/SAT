import { expect, test } from '@playwright/test';
import { DESKTOP, PHONE, TOPIC, closeOpened, evidence, seedHv } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-3.5] TC-019 the S29 link of Bệnh viện shows the S31 layout (bar, scene, full-width panel)', async ({ browser }) => {
  test.setTimeout(90_000);
  for (const vp of [DESKTOP, PHONE]) {
    const { page, ctx } = await seedHv(browser, 2, { viewport: vp });
    await page.goto(TOPIC('benh-vien'));
    await expect(page.locator('[data-screen="S31"]')).toBeVisible();
    await expect(page.locator('.story-panel').last()).toBeVisible();
    const bar = (await page.locator('.story-bar').boundingBox())!;
    const stage = (await page.locator('.story-stage').boundingBox())!;
    const panel = (await page.locator('.story-panel').last().boundingBox())!;
    expect(bar.y).toBeLessThan(stage.y + 1);
    expect(stage.y + stage.height).toBeLessThanOrEqual(panel.y + 2);
    expect(panel.width, 'panel spans the width').toBeGreaterThanOrEqual(vp.width - 2);
    expect(stage.width).toBeGreaterThanOrEqual(vp.width - 2);
    await expect(page.locator('[data-screen="S29"]')).toHaveCount(0);
    await evidence(page, 'TC-019', vp.width);
    await ctx.close();
  }
});
