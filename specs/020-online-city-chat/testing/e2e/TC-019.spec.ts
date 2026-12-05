import { expect, test } from '@playwright/test';
import { FULL, HD, PHONE, channelIcon, city, closeOpened, evidence, openCity, panel, sameHv, state } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-4.2] TC-019 S26 always opens with no chat panel, "Kênh chung" only a round button (old localStorage value, all widths, after a round trip, 2D)', async ({ browser }) => {
  test.setTimeout(240_000);
  const { hvs: [a] } = await city(browser, ['']);
  const check = async (page: import('@playwright/test').Page, tag: string) => {
    await expect(channelIcon(page)).toBeVisible();
    await expect(panel(page)).toBeHidden();
    expect((await state(page)).channel.open).toBe(false);
    await evidence(page, 'TC-019', tag);
  };
  const old = async (page: import('@playwright/test').Page) =>
    page.addInitScript(() => {
      try {
        localStorage.setItem('sat.city.channel', 'open');
      } catch {
        /* ignore */
      }
    });
  // 1. 390×844
  await old(a!.page);
  await a!.page.setViewportSize(PHONE);
  await openCity(a!.page);
  await check(a!.page, '1');
  // 2. 1280×720 and 1920×1080
  for (const [vp, tag] of [[HD, '2a'], [FULL, '2b']] as const) {
    const o = await sameHv(browser, a!, { viewport: vp });
    await old(o.page);
    await openCity(o.page);
    await check(o.page, tag);
    // 3. open the panel, go to "Cửa hàng", come back
    if (tag === '2a') {
      await channelIcon(o.page).click();
      await expect(panel(o.page)).toBeVisible();
      await o.page.locator('.village-label[data-item="store"]').focus();
      await o.page.keyboard.press('Enter');
      await expect(o.page).toHaveURL(/cua-hang/, { timeout: 60_000 });
      await o.page.getByRole('button', { name: 'Quay lại' }).first().click();
      await expect.poll(async () => (await state(o.page)).connection, { timeout: 40_000 }).toBe('online');
      await check(o.page, '3');
    }
    await o.ctx.close();
  }
  // 4. 2D
  const d = await sameHv(browser, a!, { noWebGL: true });
  await old(d.page);
  await openCity(d.page);
  await check(d.page, '4');
});
