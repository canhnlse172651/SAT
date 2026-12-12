import { expect, test } from '@playwright/test';
import { channelIcon, channelInput, channelTab, chatIcon, city, closeOpened, evidence, foldButton, menu, openCity, optionsButton, panel, startChat } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-4.12] TC-089 "Thu gọn" folds to the round buttons (focus on "Kênh chung"), keeps the typed text; Esc in the menu closes only the menu; Esc in the input folds', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(a!.page);
  await openCity(b!.page);
  await startChat(a!, b!);
  await channelTab(a!.page).click();
  // 1.
  await channelInput(a!.page).fill('chào');
  await foldButton(a!.page).click();
  await expect(panel(a!.page)).toBeHidden();
  await expect(channelIcon(a!.page)).toBeVisible();
  await expect(chatIcon(a!.page)).toHaveAccessibleName(/^Trò chuyện với Lê Bích/);
  await expect(channelIcon(a!.page)).toBeFocused();
  await evidence(a!.page, 'TC-089', 1);
  // 2.
  await channelIcon(a!.page).click();
  await expect(channelInput(a!.page)).toHaveValue('chào');
  // 3.
  await optionsButton(a!.page).click();
  await expect(menu(a!.page)).toBeVisible();
  await a!.page.keyboard.press('Escape');
  await expect(menu(a!.page)).toHaveCount(0);
  await expect(panel(a!.page)).toBeVisible();
  // 4.
  await channelInput(a!.page).focus();
  await a!.page.keyboard.press('Escape');
  await expect(panel(a!.page)).toBeHidden();
  await expect(channelIcon(a!.page)).toBeFocused();
  await expect(chatIcon(a!.page)).toBeVisible();
});
