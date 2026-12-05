import { expect, test } from '@playwright/test';
import { DESKTOP, PHONE, closeOpened, evidence, seedHv } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-4.4] TC-024 old S30 link of 5.1 shows the S31 layout (scene + bottom panel) on desktop and phone', async ({ browser }) => {
  test.setTimeout(90_000);
  for (const vp of [DESKTOP, PHONE]) {
    const { page, ctx } = await seedHv(browser, 2, { viewport: vp });
    await page.goto('/giai-tri/giao-tiep/di-lai/1');
    await expect(page.getByRole('heading', { level: 1, name: 'Đi lại & hỏi đường · 出行和问路 chūxíng hé wèn lù' })).toBeVisible();
    await expect(page.locator('.story-panel').last()).toBeVisible();
    const stage = (await page.locator('.story-stage').boundingBox())!;
    const panel = (await page.locator('.story-panel').last().boundingBox())!;
    expect(stage.y + stage.height).toBeLessThanOrEqual(panel.y + 2);
    expect(panel.width).toBeGreaterThanOrEqual(vp.width - 2);
    await expect(page.locator('[data-screen="S30"]')).toHaveCount(0);
    await evidence(page, 'TC-024', vp.width);
    await ctx.close();
  }
});
