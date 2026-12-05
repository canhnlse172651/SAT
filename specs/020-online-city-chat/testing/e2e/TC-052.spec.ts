import { expect, test } from '@playwright/test';
import { api, blockAsk, blockedDialog, call, card, channelList, city, closeOpened, evidence, menu, nameTag, onlineButton, openChannel, openCity, optionsButton, row, sameHv, sayChannel, startChat, state } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-8.3] TC-052 "Chặn" from the card ("Hủy" first), the list, the chat panel and a sender name in "Kênh chung" asks, then says "Đã chặn {B}."; kept after signing in again / on another device', async ({ browser }) => {
  test.setTimeout(240_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(a!.page);
  await openCity(b!.page);
  const done = a!.page.getByText('Đã chặn Lê Bích.');
  const unblock = () => call(a!.page, 'DELETE', `/api/city/blocks/${b!.id}`);
  // 1 – 2. card: "Hủy", then "Chặn"
  await nameTag(a!.page, 'Lê Bích').click();
  await card(a!.page, 'Lê Bích').getByRole('button', { name: 'Chặn', exact: true }).click();
  await expect(blockAsk(a!.page, 'Lê Bích')).toBeVisible();
  await blockAsk(a!.page, 'Lê Bích').getByRole('button', { name: 'Hủy' }).click();
  await expect(blockAsk(a!.page, 'Lê Bích')).toHaveCount(0);
  expect((await state(a!.page)).blocks).toEqual([]);
  await card(a!.page, 'Lê Bích').getByRole('button', { name: 'Chặn', exact: true }).click();
  await blockAsk(a!.page, 'Lê Bích').getByRole('button', { name: 'Chặn', exact: true }).click();
  await expect(done).toBeVisible();
  await expect.poll(async () => (await state(a!.page)).blocks).toEqual([b!.id]);
  await evidence(a!.page, 'TC-052', 1);
  // 3a. list
  await unblock();
  await a!.page.reload();
  await openCity(a!.page);
  await onlineButton(a!.page).click();
  await row(a!.page, b!.id).getByRole('button', { name: 'Chặn', exact: true }).click();
  await blockAsk(a!.page, 'Lê Bích').getByRole('button', { name: 'Chặn', exact: true }).click();
  await expect(done).toBeVisible();
  // 3b. chat panel
  await unblock();
  await a!.page.reload();
  await openCity(a!.page);
  await startChat(a!, b!);
  await optionsButton(a!.page).click();
  await menu(a!.page).getByRole('menuitem', { name: 'Chặn' }).click();
  await blockAsk(a!.page, 'Lê Bích').getByRole('button', { name: 'Chặn', exact: true }).click();
  await expect(done).toBeVisible();
  // 3c. sender name in "Kênh chung" (B offline)
  await unblock();
  await a!.page.reload();
  await openCity(a!.page);
  await b!.page.waitForTimeout(1200);
  await sayChannel(b!.page, 'Tin của Bích');
  await b!.page.goto('about:blank');
  await expect.poll(async () => (await state(a!.page)).players.length, { timeout: 15_000 }).toBe(0);
  await openChannel(a!.page);
  await channelList(a!.page).filter({ hasText: 'Tin của Bích' }).getByRole('button', { name: 'Lê Bích' }).click();
  await blockAsk(a!.page, 'Lê Bích').getByRole('button', { name: 'Chặn', exact: true }).click();
  await expect(done).toBeVisible();
  await evidence(a!.page, 'TC-052', 2);
  // kept: signing in again (new session) and another device
  const again = await sameHv(browser, a!);
  expect((await api(again.page, 'GET', '/api/city/me')).blocks.map((x: any) => x.userId)).toEqual([b!.id]);
  await openCity(again.page);
  await openChannel(again.page);
  await optionsButton(again.page).click();
  await menu(again.page).getByRole('menuitem', { name: 'Danh sách chặn' }).click();
  await expect(blockedDialog(again.page).getByText('Lê Bích')).toBeVisible();
  await evidence(again.page, 'TC-052', 3);
});
