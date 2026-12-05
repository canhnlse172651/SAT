/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { PARK_ROWS, PHONE, SMALL, closeExtra, closeOpened, guideButton, newHv, openMap, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-14.11] TC-104 phones: the submenu covers the menu with "Quay lại · {nhóm}"', async ({ browser }) => {
  test.setTimeout(240000);
  for (const vp of [PHONE, SMALL]) {
    const { ctx, page } = await newHv(browser, { viewport: vp, hasTouch: true });
    await openMap(page);
    await guideButton(page).tap();
    await page.waitForTimeout(600); // the menu's opening animation
    const menu = page.locator('.village-guide:not(.village-guide--sub)');
    const m0 = (await menu.boundingBox())!;
    await page.getByRole('menuitem', { name: 'Công viên', exact: true }).tap();
    await page.waitForTimeout(600);
    const subBox = (await page.locator('.village-guide--sub').boundingBox())!;
    console.log('[TC-104]', vp.width, 'menu', JSON.stringify(m0), 'sub', JSON.stringify(subBox), 'sub list', JSON.stringify(await page.locator('#village-guide-submenu').boundingBox()));
    expect(Math.abs(subBox.y - m0.y), 'top edge level with the menu').toBeLessThan(2);
    await expect(menu).toBeHidden();
    const rows = page.locator('#village-guide-submenu [role=menuitem]');
    const texts = (await rows.allInnerTexts()).map((t) => t.trim());
    expect(texts).toEqual(['Quay lại · Công viên', ...PARK_ROWS]);
    const first = await rows.first().evaluate((e) => [...e.children].map((c) => (c.getAttribute('class') ?? c.tagName).split(' ')[0]));
    console.log('[TC-104] back row children', JSON.stringify(first));
    expect(first[0]).not.toBe('village-guide__name');
    await expect(page.getByRole('menuitem', { name: 'Quảng trường', exact: true })).toBeFocused();
    await page.getByRole('menuitem', { name: 'Quay lại · Công viên' }).tap();
    await expect(page.locator('#village-guide-submenu')).toHaveCount(0);
    await expect(menu).toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'Công viên', exact: true })).toBeFocused();
    await page.getByRole('menuitem', { name: 'Giao tiếp', exact: true }).tap();
    expect((await rows.first().innerText()).trim()).toBe('Quay lại · Giao tiếp');
    await page.getByRole('menuitem', { name: 'Sân bay', exact: true }).tap();
    await expect(page.locator('.village-guide')).toHaveCount(0);
    const d = (await village(page)).doors.airport as number[];
    await expect.poll(async () => { const g = (await village(page)).goal; return g ? Math.hypot(g.x - d[0]!, g.z - d[1]!) : 99; }, { timeout: 3000 }).toBeLessThan(0.05);
    await ctx.close();
  }
});
