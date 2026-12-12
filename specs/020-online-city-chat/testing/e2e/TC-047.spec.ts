import { expect, test } from '@playwright/test';
import { channelTab, chatIcon, chatInput, chatTab, city, closeOpened, evidence, menu, openCity, optionsButton, panel, startChat } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-7.6] TC-047 "Kết thúc" asks first ("Ở lại" keeps it); after "Kết thúc" A is back on "Kênh chung", B sees "{A} đã rời cuộc trò chuyện." with the input off and "Đóng"', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(a!.page);
  await openCity(b!.page);
  await startChat(a!, b!);
  // 1. "Kết thúc" → "Ở lại"
  await optionsButton(a!.page).click();
  await menu(a!.page).getByRole('menuitem', { name: 'Kết thúc' }).click();
  const ask = a!.page.getByRole('alertdialog').filter({ hasText: 'Kết thúc trò chuyện với Lê Bích? Tin nhắn sẽ không được lưu lại.' });
  await expect(ask).toBeVisible();
  await ask.getByRole('button', { name: 'Ở lại' }).click();
  await expect(ask).toHaveCount(0);
  await expect(chatTab(a!.page)).toHaveAttribute('aria-selected', 'true');
  // 2. "Kết thúc" → "Kết thúc"
  await optionsButton(a!.page).click();
  await menu(a!.page).getByRole('menuitem', { name: 'Kết thúc' }).click();
  await ask.getByRole('button', { name: 'Kết thúc' }).click();
  await expect(chatTab(a!.page)).toHaveCount(0);
  await expect(panel(a!.page)).toBeVisible();
  await expect(channelTab(a!.page)).toHaveAttribute('aria-selected', 'true');
  await expect(channelTab(a!.page)).toBeFocused();
  await expect(chatIcon(a!.page)).toHaveCount(0);
  await evidence(a!.page, 'TC-047', 1);
  const tp = b!.page.locator('#city-tabpanel-chat');
  await expect(tp.getByText('Trần An đã rời cuộc trò chuyện.')).toBeVisible();
  await expect(chatInput(b!.page, 'Trần An')).toBeDisabled();
  await expect(tp.locator('button.city-send')).toBeDisabled();
  const close = tp.getByRole('button', { name: 'Đóng' });
  await expect(close).toBeVisible();
  const line = await tp.locator('.city-messages').getByText('Trần An đã rời cuộc trò chuyện.').evaluate((el) => {
    const r = document.createRange();
    const t = Array.from(el.childNodes).find((n) => n.nodeType === 3 && n.textContent!.includes('rời')) ?? el;
    r.selectNodeContents(t);
    const b = r.getBoundingClientRect();
    return { y: b.y, height: b.height };
  });
  console.log('TC-047 boxes', JSON.stringify(line), JSON.stringify(await close.boundingBox()));
  const cb = (await close.boundingBox())!;
  expect(cb.y, '"Đóng" right below the line').toBeGreaterThanOrEqual(line.y + line.height - 1);
  expect(cb.y - (line.y + line.height)).toBeLessThan(40);
  await evidence(b!.page, 'TC-047', 2);
  // 3. B: "Tùy chọn" only has "Chặn"; then "Đóng"
  await optionsButton(b!.page).click();
  expect(await menu(b!.page).getByRole('menuitem').allInnerTexts()).toEqual(['Chặn']);
  await b!.page.keyboard.press('Escape');
  await close.click();
  await expect(chatTab(b!.page)).toHaveCount(0);
  await expect(chatIcon(b!.page)).toHaveCount(0);
  await expect(channelTab(b!.page)).toHaveAttribute('aria-selected', 'true');
});
