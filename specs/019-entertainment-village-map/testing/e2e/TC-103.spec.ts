/* eslint-disable @typescript-eslint/no-explicit-any */
// Updated 2026-12-08 (V26-100): the submenu in the menu's dark frame, the open group row darker with a green ‹.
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
    // V26-100: the same dark frame as the menu, no title; "Công viên" highlighted (darker) with a green ‹
    await expect(page.locator('.village-guide--sub').getByRole('heading')).toHaveCount(0);
    const look = await page.evaluate(() => {
      const st = (sel: string) => { const s = getComputedStyle(document.querySelector(sel)!); return [s.backgroundColor, s.borderTopColor, s.borderTopLeftRadius, s.color].join(' | '); };
      const rows = [...document.querySelectorAll('#village-guide-menu [role=menuitem]')].map((e) => ({ t: e.textContent?.trim(), bg: getComputedStyle(e).backgroundColor, chev: e.querySelector('.village-guide__chevron') ? getComputedStyle(e.querySelector('.village-guide__chevron')!).color : null }));
      return { menu: st('.village-guide:not(.village-guide--sub)'), sub: st('.village-guide--sub'), rows };
    });
    console.log('[TC-103]', vp.width, 'look', JSON.stringify(look));
    expect(look.sub, 'the submenu has the menu\'s dark frame').toBe(look.menu);
    expect(look.menu, 'a dark translucent frame, 24 px').toMatch(/^rgba\((\d{1,2}), (\d{1,2}), (\d{1,2}), 0\.[67]\d*\) \| .* \| 24px \| rgb\(255, 255, 255\)$/);
    const parkRow = look.rows.find((r) => r.t === 'Công viên')!;
    const alphaOf = (c: string) => { const n = (c.match(/[\d.]+/g) ?? []).map(Number); return n.length > 3 ? n[3]! : 1; };
    expect(alphaOf(parkRow.bg), `"Công viên" darker than the other rows (${parkRow.bg})`).toBeGreaterThan(0.3);
    for (const r of look.rows.filter((x) => x.t !== 'Công viên')) expect(alphaOf(r.bg), `${r.t}: no own background`).toBe(0);
    const [cr = 0, cg = 0, cb = 0] = (parkRow.chev!.match(/[\d.]+/g) ?? []).map(Number);
    expect(cg > cr && cg > cb && cg > 150, `a green ‹ (${parkRow.chev})`).toBe(true);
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
