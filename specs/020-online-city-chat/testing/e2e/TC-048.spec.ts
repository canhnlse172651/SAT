import { expect, test } from '@playwright/test';
import { city, closeOpened, evidence, goOffline, openCity, startChat, state } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-7.7] TC-048 when A leaves (into "Cửa hàng", or offline > 10 s) B\'s chat shows "{A} đã rời cuộc trò chuyện." as in AC-7.6', async ({ browser }) => {
  test.setTimeout(240_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(a!.page);
  await openCity(b!.page);
  const tp = b!.page.locator('#city-tabpanel-chat');
  // 1. A goes into "Cửa hàng"
  await startChat(a!, b!);
  await a!.page.locator('.village-label[data-item="store"]').focus();
  await a!.page.keyboard.press('Enter');
  await expect(tp.getByText('Trần An đã rời cuộc trò chuyện.')).toBeVisible({ timeout: 15_000 });
  await expect(tp.getByRole('button', { name: 'Đóng' })).toBeVisible();
  await evidence(b!.page, 'TC-048', 1);
  await tp.getByRole('button', { name: 'Đóng' }).click();
  // 2. A offline for more than 10 s
  await openCity(a!.page);
  await expect.poll(async () => (await state(b!.page)).players.length, { timeout: 15_000 }).toBe(1);
  await b!.page.waitForTimeout(1000);
  await startChat(a!, b!);
  await goOffline(a!);
  await expect(tp.getByText('Trần An đã rời cuộc trò chuyện.')).toBeVisible({ timeout: 15_000 });
  await expect(tp.getByRole('button', { name: 'Đóng' })).toBeVisible();
  await evidence(b!.page, 'TC-048', 2);
  await a!.ctx.setOffline(false);
});
