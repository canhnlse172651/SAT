import { expect, test } from '@playwright/test';
import { api, blockedDialog, channelTexts, city, closeOpened, evidence, inviteBox, menu, openChannel, openCity, optionsButton, sayChannel } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-8.8] TC-057 "Bỏ chặn" says "Đã bỏ chặn {B}.", brings B\'s messages back and allows invitations again', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(b!.page);
  await sayChannel(b!.page, 'Tin của Bích');
  await api(a!.page, 'POST', '/api/city/blocks', { userId: b!.id });
  await openCity(a!.page);
  await openChannel(a!.page);
  await a!.page.waitForTimeout(800);
  expect(await channelTexts(a!.page)).toEqual([]);
  await optionsButton(a!.page).click();
  await menu(a!.page).getByRole('menuitem', { name: 'Danh sách chặn' }).click();
  await blockedDialog(a!.page).getByRole('button', { name: 'Bỏ chặn' }).click();
  await expect(a!.page.getByText('Đã bỏ chặn Lê Bích.')).toBeVisible();
  await blockedDialog(a!.page).getByRole('button', { name: 'Đóng' }).first().click();
  await expect(blockedDialog(a!.page)).toHaveCount(0);
  await openChannel(a!.page);
  await expect.poll(() => channelTexts(a!.page)).toEqual(['Tin của Bích']);
  await evidence(a!.page, 'TC-057', 1);
  // invitations both ways
  await a!.page.getByRole('button', { name: 'Trò chuyện với Lê Bích' }).click();
  await expect(inviteBox(b!.page)).toBeVisible();
  await inviteBox(b!.page).getByRole('button', { name: 'Từ chối' }).click();
  await b!.page.getByRole('button', { name: 'Trò chuyện với Trần An' }).click();
  await expect(inviteBox(a!.page)).toBeVisible();
  await evidence(a!.page, 'TC-057', 2);
});
