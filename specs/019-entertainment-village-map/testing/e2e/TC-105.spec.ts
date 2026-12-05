/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { HD, PARK_ROWS, PHONE, closeExtra, closeOpened, guideButton, newHv, openMap, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-14.12] TC-105 the submenus by keyboard', async ({ browser }) => {
  test.setTimeout(240000);
  for (const vp of [HD, PHONE]) {
    const { ctx, page } = await newHv(browser, { viewport: vp });
    await openMap(page);
    const item = (n: string) => page.getByRole('menuitem', { name: n, exact: true });
    await guideButton(page).focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect(item('Công viên')).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(item('Quảng trường')).toBeFocused();
    const subRows = page.locator('#village-guide-submenu [role=menuitem]');
    const n = await subRows.count();
    const seen: string[] = [];
    for (let k = 0; k < n; k++) {
      await page.keyboard.press('ArrowDown');
      seen.push(await page.evaluate(() => document.activeElement?.textContent?.trim() ?? ''));
    }
    console.log('[TC-105]', vp.width, 'down', JSON.stringify(seen));
    expect(seen.at(-1)).toBe('Quảng trường');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Home');
    expect(await page.evaluate(() => document.activeElement?.textContent?.trim())).toBe(vp === PHONE ? 'Quay lại · Công viên' : 'Quảng trường');
    await page.keyboard.press('End');
    await expect(item(PARK_ROWS[2]!)).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('#village-guide-submenu')).toHaveCount(0);
    await expect(item('Công viên')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect(item('Giao tiếp')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(item('Nhà hàng')).toBeFocused();
    await expect(page.getByRole('menu', { name: 'Giao tiếp' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#village-guide-submenu')).toHaveCount(0);
    await expect(item('Giao tiếp')).toBeFocused();
    await page.keyboard.press('Space');
    await expect(page.locator('#village-guide-submenu')).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(page.locator('.village-guide')).toHaveCount(0);
    await guideButton(page).focus();
    await page.keyboard.press('Enter');
    await item('Giao tiếp').focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('End');
    await expect(item('Sân bay')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('.village-guide')).toHaveCount(0);
    const d = (await village(page)).doors.airport as number[];
    await expect.poll(async () => { const g = (await village(page)).goal; return g ? Math.hypot(g.x - d[0]!, g.z - d[1]!) : 99; }, { timeout: 3000 }).toBeLessThan(0.05);
    await ctx.close();
  }
});
