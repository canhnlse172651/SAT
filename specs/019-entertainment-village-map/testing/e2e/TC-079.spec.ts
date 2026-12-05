/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { HD, PHONE, closeExtra, closeOpened, guideButton, newHv, openMap } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-14.1] TC-079 the round "Chỉ đường" button in the column of map buttons', async ({ browser }) => {
  test.setTimeout(180000);
  for (const vp of [HD, PHONE]) {
    const { ctx, page } = await newHv(browser, { viewport: vp });
    await openMap(page);
    const g = guideButton(page);
    const b = (await g.boundingBox())!;
    expect(Math.round(b.width)).toBe(48);
    expect(Math.round(b.height)).toBe(48);
    await expect(g.locator('svg')).toHaveCount(1);
    for (const name of ['Phóng to', 'Thu nhỏ', 'Về nhân vật']) {
      const o = (await page.getByRole('button', { name }).boundingBox())!;
      expect(Math.abs(o.x + o.width / 2 - (b.x + b.width / 2)), name).toBeLessThan(3);
    }
    const tip = page.locator('.village-zoom__tip');
    await g.hover();
    await expect.poll(async () => Number(await tip.evaluate((e) => getComputedStyle(e).opacity))).toBe(1);
    await expect(tip).toHaveText('Chỉ đường');
    await page.mouse.move(5, vp.height / 2);
    await page.locator('.village-label[data-item="farm"]').focus();
    await page.keyboard.press('Tab');
    await expect(g).toBeFocused();
    await expect.poll(async () => Number(await tip.evaluate((e) => getComputedStyle(e).opacity))).toBe(1);
    await ctx.close();
  }
  const two = await newHv(browser, { viewport: PHONE, noWebGL: true });
  await two.page.goto('/giai-tri');
  await expect(two.page.locator('.village-card').first()).toBeVisible({ timeout: 15_000 });
  await expect(two.page.getByRole('button', { name: 'Chỉ đường', exact: true })).toHaveCount(0);
});
