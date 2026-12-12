import { expect, test } from '@playwright/test';
import { channelTab, chatInput, chatTab, city, closeOpened, evidence, menu, openCity, optionsButton, panel, startChat } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-7.1] TC-042 an accepted invitation opens the panel on "Trò chuyện với {other}" after "Kênh chung": note, list, focused input, "0/200", "Gửi"; "Tùy chọn" has "Chặn", "Kết thúc"', async ({ browser }) => {
  test.setTimeout(150_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(a!.page);
  await openCity(b!.page);
  await startChat(a!, b!);
  for (const [p, other, n] of [[a!.page, 'Lê Bích', 1], [b!.page, 'Trần An', 2]] as const) {
    await expect(panel(p)).toBeVisible();
    const tabs = p.locator('[role="tablist"] [role="tab"]');
    await expect(tabs).toHaveCount(2);
    expect(await tabs.evaluateAll((els) => els.map((e) => e.getAttribute('data-tab')))).toEqual(['channel', 'chat']);
    await expect(chatTab(p)).toHaveAttribute('aria-selected', 'true');
    await expect(channelTab(p)).toHaveAttribute('aria-selected', 'false');
    await expect(chatTab(p)).toHaveAccessibleName(`Trò chuyện với ${other}`);
    const tp = p.locator('#city-tabpanel-chat');
    await expect(tp.getByText('Cuộc trò chuyện này không được lưu lại.', { exact: true })).toBeVisible();
    await expect(tp.getByRole('list', { name: `Trò chuyện với ${other}` })).toBeAttached();
    await expect(chatInput(p, other)).toBeFocused();
    await expect(tp.locator('.city-input__count')).toHaveText('0/200');
    await expect(tp.getByRole('button', { name: 'Gửi' })).toBeVisible();
    await optionsButton(p).click();
    const items = menu(p).getByRole('menuitem');
    expect(await items.allInnerTexts()).toEqual(['Chặn', 'Kết thúc']);
    await evidence(p, 'TC-042', n);
    await p.keyboard.press('Escape');
  }
});
