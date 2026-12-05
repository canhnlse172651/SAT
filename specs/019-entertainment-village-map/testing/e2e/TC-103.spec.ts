/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { FULL, HD, PARK_ROWS, TALK_ROWS, closeExtra, closeOpened, guideButton, newHv, openMap, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-14.10] TC-103 wide windows: group rows open their submenu beside the menu', async ({ browser }) => {
  test.setTimeout(240000);
  for (const vp of [HD, FULL]) {
    const { ctx, page } = await newHv(browser, { viewport: vp });
    await openMap(page);
    await guideButton(page).click();
    await page.waitForTimeout(600); // the menu's opening animation
    const menu = page.locator('.village-guide:not(.village-guide--sub)');
    const m0 = (await menu.boundingBox())!;
    const park = page.getByRole('menuitem', { name: 'Công viên', exact: true });
    await park.click();
    const sub = page.locator('#village-guide-submenu');
    await expect(sub).toBeVisible();
    await page.waitForTimeout(600);
    const s = (await page.locator('.village-guide--sub').boundingBox())!;
    const pr = (await park.boundingBox())!;
    expect(s.x + s.width, 'left of the menu').toBeLessThanOrEqual(m0.x + 1);
    expect(Math.abs(s.width - m0.width)).toBeLessThan(2);
    expect(Math.abs(s.y - pr.y) < 3 || s.y + s.height <= vp.height, 'level with the row (or moved up)').toBe(true);
    expect(await sub.getByRole('menuitem').allInnerTexts()).toEqual(PARK_ROWS);
    await expect(park).toHaveAttribute('aria-expanded', 'true');
    const m1 = (await menu.boundingBox())!;
    console.log('[TC-103]', vp.width, 'menu before', JSON.stringify(m0), 'after', JSON.stringify(m1), 'sub', JSON.stringify(s));
    expect(Math.abs(m1.height - m0.height) + Math.abs(m1.y - m0.y)).toBeLessThan(2);
    expect((await village(page)).goal).toBeNull();
    const talk = page.getByRole('menuitem', { name: 'Giao tiếp', exact: true });
    await talk.click();
    await expect(park).toHaveAttribute('aria-expanded', 'false');
    expect(await page.locator('#village-guide-submenu').getByRole('menuitem').allInnerTexts()).toEqual(TALK_ROWS);
    await talk.click();
    await expect(page.locator('#village-guide-submenu')).toHaveCount(0);
    await expect(menu).toBeVisible();
    await talk.click();
    await page.getByRole('menuitem', { name: 'Ngân hàng & bưu điện', exact: true }).click();
    await expect(page.locator('.village-guide')).toHaveCount(0);
    const d = (await village(page)).doors.conv7 as number[];
    await expect.poll(async () => { const g = (await village(page)).goal; return g ? Math.hypot(g.x - d[0]!, g.z - d[1]!) : 99; }, { timeout: 3000 }).toBeLessThan(0.05);
    await ctx.close();
  }
});
