import { expect, test } from '@playwright/test';
import { FULL, HD, SMALL, channelIcon, channelTab, chatIcon, chatTab, city, closeOpened, evidence, foldButton, openCity, startChat } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-13.8] TC-103 two round chat buttons when folded, none while the panel is open (any tab, any width, 3D and 2D), back when folded again', async ({ browser }) => {
  test.setTimeout(480_000);
  const shown = (p: import('@playwright/test').Page) => p.locator('[data-chat-icon]').evaluateAll((els) => els.filter((e) => (e as HTMLElement).offsetParent !== null).length);
  for (const vp of [SMALL, HD, FULL])
    for (const noWebGL of [false, true]) {
      const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích'], [{ viewport: vp, noWebGL }, { viewport: HD }]);
      await openCity(a!.page);
      await openCity(b!.page);
      await startChat(a!, b!);
      await foldButton(a!.page).click();
      expect(await shown(a!.page)).toBe(2);
      for (const [open, tab] of [[() => channelIcon(a!.page).click(), channelTab], [() => chatIcon(a!.page).click(), chatTab]] as const) {
        await open();
        await expect(tab(a!.page)).toHaveAttribute('aria-selected', 'true');
        expect(await shown(a!.page)).toBe(0);
        await expect(a!.page.locator('[role="tablist"] [role="tab"]')).toHaveCount(2);
        await foldButton(a!.page).click();
        expect(await shown(a!.page)).toBe(2);
      }
      await evidence(a!.page, 'TC-103', `${vp.width}-${noWebGL ? '2d' : '3d'}`);
      await a!.ctx.close();
      await b!.ctx.close();
    }
});
