import { expect, test } from '@playwright/test';
import { DESKTOP, PHONE, closeOpened, evidence, newHv, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-18.1] TC-109 the bottom panel at a turn: "Lượt 1/5", 3 options in a row from 1024 px, a column below; the hint after a wrong one', async ({ browser }) => {
  test.setTimeout(150_000);
  for (const vp of [DESKTOP, PHONE]) {
    const { page, ctx } = await newHv(browser, { viewport: vp });
    await page.goto('/giai-tri/nha-hang');
    await waitPhase(page, ['await']);
    await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
    await waitPhase(page, ['stage']);
    await expect(page.locator('.conv-option[data-state="open"]')).toHaveCount(3, { timeout: 30_000 });
    const panel = page.locator('.story-panel').last();
    await expect(panel.getByText('Lượt 1/5')).toBeVisible();
    const boxes = await page.locator('.conv-option').evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => ({ x: r.left, y: r.top })));
    if (vp.width >= 1024) expect(new Set(boxes.map((b) => Math.round(b.y))).size, 'one row').toBe(1);
    else expect(new Set(boxes.map((b) => Math.round(b.x))).size, 'one column').toBe(1);
    await page.locator('.conv-option:not([data-right="true"])').first().click();
    await expect(page.locator('.conv-hint')).toBeVisible();
    await evidence(page, 'TC-109', vp.width);
    await ctx.close();
  }
});
