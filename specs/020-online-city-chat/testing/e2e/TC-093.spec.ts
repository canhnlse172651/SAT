import { expect, test } from '@playwright/test';
import { inviteFromList, FULL, HD, PHONE, channelIcon, channelInput, chatTab, city, closeOpened, evidence, foldButton, inviteBox, menu, openChannel, openCity, optionsButton } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-7.12] TC-093 a new chat switches the one panel to its new tab (typed channel text kept); accepted while folded it opens on that tab; always one panel, at most one selected tab', async ({ browser }) => {
  test.setTimeout(420_000);
  for (const vp of [PHONE, HD, FULL]) {
    const { hvs: [a, b, c] } = await city(browser, ['Trần An', 'Lê Bích', 'Phạm Cường'], { viewport: vp });
    for (const hv of [a!, b!, c!]) await openCity(hv.page);
    const count = async () => {
      expect(await a!.page.locator('section.city-panel').count()).toBe(1);
      expect(await a!.page.locator('[role="tab"][aria-selected="true"]').count()).toBeLessThanOrEqual(1);
    };
    await openChannel(a!.page);
    await channelInput(a!.page).fill('đang gõ');
    // 1. B invites, A accepts
    await inviteFromList(b!.page, a!.id);
    await inviteBox(a!.page).getByRole('button', { name: 'Đồng ý' }).click();
    await expect(chatTab(a!.page)).toHaveAttribute('aria-selected', 'true');
    await expect(chatTab(a!.page)).toHaveAccessibleName('Trò chuyện với Lê Bích');
    await count();
    await a!.page.locator('button[role="tab"][data-tab="channel"]').click();
    await expect(channelInput(a!.page)).toHaveValue('đang gõ');
    await count();
    // 2. A folds; B ends; C invites, A accepts while folded
    await foldButton(a!.page).click();
    await optionsButton(b!.page).click();
    await menu(b!.page).getByRole('menuitem', { name: 'Kết thúc' }).click();
    await b!.page.getByRole('alertdialog').getByRole('button', { name: 'Kết thúc' }).click();
    await a!.page.waitForTimeout(800);
    await inviteFromList(c!.page, a!.id);
    await inviteBox(a!.page).getByRole('button', { name: 'Đồng ý' }).click();
    await expect(chatTab(a!.page)).toHaveAttribute('aria-selected', 'true');
    await expect(chatTab(a!.page)).toHaveAccessibleName('Trò chuyện với Phạm Cường');
    await count();
    await evidence(a!.page, 'TC-093', vp.width);
    for (const hv of [a!, b!, c!]) await hv.ctx.close();
    void channelIcon;
  }
});
