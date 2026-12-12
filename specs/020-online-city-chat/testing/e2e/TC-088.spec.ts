import { expect, test } from '@playwright/test';
import { HD, PHONE, channelIcon, channelTab, city, closeOpened, evidence, foldButton, openCity, panel, postAll, rawJoin, senders, startChat } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-4.11] TC-088 the round "Kênh chung" opens the panel on its tab, scrolled to the newest, focus on the tab (not the input, no virtual keyboard)', async ({ browser }) => {
  test.setTimeout(240_000);
  for (const vp of [PHONE, HD]) {
    const { g, hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích'], { viewport: vp });
    await postAll(await senders(browser, g.page, 3), Array.from({ length: 30 }, (_, i) => `Tin ${i + 1}`));
    await openCity(a!.page);
    await openCity(b!.page);
    await startChat(a!, b!);
    await foldButton(a!.page).click();
    await expect(panel(a!.page)).toBeHidden();
    const h0 = await a!.page.evaluate(() => window.visualViewport?.height ?? window.innerHeight);
    await channelIcon(a!.page).click();
    await expect(channelTab(a!.page)).toHaveAttribute('aria-selected', 'true');
    const list = a!.page.locator('#city-tabpanel-channel ol.city-messages');
    await expect.poll(() => list.evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight)).toBeLessThan(4);
    await expect(channelTab(a!.page)).toBeFocused();
    expect(await a!.page.evaluate(() => document.activeElement?.tagName)).not.toBe('INPUT');
    expect(await a!.page.evaluate(() => window.visualViewport?.height ?? window.innerHeight)).toBe(h0);
    await evidence(a!.page, 'TC-088', vp.width);
    void rawJoin;
  }
});
