import { expect, test } from '@playwright/test';
import { inviteFromList, onlineButton, row, blockAsk, card, city, closeOpened, evidence, inviteBox, menu, nameTag, openCity, optionsButton, startChat, state } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-8.6] TC-055 blocking the partner ends the chat as AC-7.6; blocking during a pending invitation closes it as AC-6.6', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b, c] } = await city(browser, ['Trần An', 'Lê Bích', 'Phạm Cường']);
  for (const hv of [a!, b!, c!]) await openCity(hv.page);
  // 1. chat, then A blocks B
  await startChat(a!, b!);
  await optionsButton(a!.page).click();
  await menu(a!.page).getByRole('menuitem', { name: 'Chặn' }).click();
  await blockAsk(a!.page, 'Lê Bích').getByRole('button', { name: 'Chặn', exact: true }).click();
  await expect(b!.page.locator('#city-tabpanel-chat').getByText('Trần An đã rời cuộc trò chuyện.')).toBeVisible();
  await expect.poll(async () => (await state(a!.page)).chat).toBeNull();
  await evidence(b!.page, 'TC-055', 1);
  // 2. C invites A (pending), A blocks C
  await inviteFromList(c!.page, a!.id);
  await expect(inviteBox(a!.page)).toBeVisible();
  await onlineButton(a!.page).click();
  await row(a!.page, c!.id).getByRole('button', { name: 'Chặn', exact: true }).click();
  await blockAsk(a!.page, 'Phạm Cường').getByRole('button', { name: 'Chặn', exact: true }).click();
  await expect(inviteBox(a!.page)).toHaveCount(0);
  await expect(c!.page.getByText('Đang chờ Trần An đồng ý…')).toHaveCount(0);
  await expect(c!.page.getByText('Lời mời đã bị hủy.')).toBeVisible();
  await evidence(c!.page, 'TC-055', 2);
});
