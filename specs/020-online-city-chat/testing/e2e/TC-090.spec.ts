import { expect, test } from '@playwright/test';
import { HD, PHONE, channelIcon, chatIcon, chatInput, city, closeOpened, evidence, foldButton, menu, openCity, optionsButton, panel, startChat } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-7.9] TC-090 folding the private tab leaves "Kênh chung" + the round private button right of it (focused); text kept; Esc folds; both stay until "Đóng" after the partner ended', async ({ browser }) => {
  test.setTimeout(240_000);
  for (const vp of [PHONE, HD]) {
    const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích'], { viewport: vp });
    await openCity(a!.page);
    await openCity(b!.page);
    await startChat(a!, b!);
    // 1.
    await chatInput(a!.page, 'Lê Bích').fill('đợi chút');
    await foldButton(a!.page).click();
    await expect(panel(a!.page)).toBeHidden();
    const ch = (await channelIcon(a!.page).boundingBox())!;
    const pr = (await chatIcon(a!.page).boundingBox())!;
    expect(pr.x, 'right of "Kênh chung"').toBeGreaterThan(ch.x + ch.width - 1);
    expect(Math.abs(pr.y - ch.y)).toBeLessThan(4);
    await expect(chatIcon(a!.page)).toHaveAccessibleName('Trò chuyện với Lê Bích');
    await expect(chatIcon(a!.page).locator('svg')).toHaveCount(1);
    await expect(chatIcon(a!.page)).toBeFocused();
    // 2.
    await expect(channelIcon(a!.page)).toBeVisible();
    await expect(chatIcon(a!.page)).toBeVisible();
    await evidence(a!.page, 'TC-090', `${vp.width}-1`);
    // 3.
    await chatIcon(a!.page).click();
    await expect(chatInput(a!.page, 'Lê Bích')).toHaveValue('đợi chút');
    await chatInput(a!.page, 'Lê Bích').focus();
    await a!.page.keyboard.press('Escape');
    await expect(panel(a!.page)).toBeHidden();
    // 4. B ends; A reopens, then "Đóng"
    await optionsButton(b!.page).click();
    await menu(b!.page).getByRole('menuitem', { name: 'Kết thúc' }).click();
    await b!.page.getByRole('alertdialog').getByRole('button', { name: 'Kết thúc' }).click();
    await a!.page.waitForTimeout(1000);
    await expect(chatIcon(a!.page)).toBeVisible();
    await chatIcon(a!.page).click();
    await a!.page.locator('#city-tabpanel-chat').getByRole('button', { name: 'Đóng' }).click();
    await expect(a!.page.locator('button[role="tab"][data-tab="chat"]')).toHaveCount(0);
    await a!.page.getByRole('button', { name: 'Thu gọn' }).click();
    await expect(chatIcon(a!.page)).toHaveCount(0);
    await evidence(a!.page, 'TC-090', `${vp.width}-2`);
    await a!.ctx.close();
    await b!.ctx.close();
  }
});
