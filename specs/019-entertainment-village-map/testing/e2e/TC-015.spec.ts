import { type Page, expect, test } from '@playwright/test';
import { FULL, HD, PHONE, SMALL, closeOpened, label, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

/** The map part of the window (§7): the window minus the top bar. */
async function check(page: Page, tag: string) {
  await page.waitForTimeout(600);
  const v = await village(page);
  const vp = page.viewportSize()!;
  expect.soft(Math.abs(v.zoom - 0.5), `${tag} zoom ${v.zoom}`).toBeLessThanOrEqual(0.01);
  expect(Math.abs(v.pxPerMetre - (v.minPxPerMetre + v.maxPxPerMetre) / 2), tag).toBeLessThan(0.02 * v.pxPerMetre);
  expect(v.pxPerMetre).toBeGreaterThan(v.minPxPerMetre);
  const top = await page.evaluate(() => document.querySelector<HTMLElement>('.village-bar')!.getBoundingClientRect().bottom);
  expect.soft(Math.abs(v.player.sx - vp.width / 2), `${tag} sx ${v.player.sx}`).toBeLessThanOrEqual(4);
  // §7: the map part = the window minus the top bar
  const cy = (vp.height + top) / 2;
  console.log(`[TC-015] ${tag}: zoom ${v.zoom} sx ${v.player.sx}/${vp.width / 2} sy ${v.player.sy} map-part centre ${cy} (app centre ${(vp.height + Math.ceil(top) + 4 - 76) / 2})`);
  expect.soft(Math.abs(v.player.sy - cy), `${tag} sy ${v.player.sy} vs ${cy} (bar ${top})`).toBeLessThanOrEqual(4);
}

test('[019:AC-4.3] TC-015 S26 opens at zoom 50 % with the HV’s chibi in the middle of the map', async ({ browser }) => {
  test.setTimeout(300_000);
  for (const vp of [SMALL, PHONE, HD, FULL]) {
    const { ctx, page } = await newHv(browser, { viewport: vp });
    await openMap(page);
    await check(page, `${vp.width}`);
    if (vp === HD) {
      // "Kênh chung" opened — the panel floats over the map, the view stays as it is
      await page.getByRole('button', { name: /^Kênh chung/ }).first().click();
      await check(page, '1280 chat');
    }
    await label(page, 'runner').focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/chay-cung-chibi$/, { timeout: 20_000 });
    await page.getByRole('button', { name: 'Quay lại bản đồ' }).click();
    await expect(page).toHaveURL(/\/giai-tri$/);
    await expect.poll(async () => (await village(page)).scene, { timeout: 30_000 }).toMatch(/3d|still/);
    await check(page, `${vp.width} back`);
    await ctx.close();
  }
});
