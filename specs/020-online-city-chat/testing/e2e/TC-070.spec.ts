import { expect, test } from '@playwright/test';
import { api, blockedDialog, card, channelList, city, closeOpened, evidence, menu, nameTag, onlineButton, openChannel, openCity, optionsButton, playersDialog, sayChannel } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-10.7] TC-070 a new Họ tên given by the GV shows on the floating name, card, list, "Danh sách chặn" and every channel message of B', async ({ browser }) => {
  test.setTimeout(180_000);
  const { g, hvs: [a, b, c] } = await city(browser, ['Trần An', 'Lê Bích', 'Phạm Cường']);
  await openCity(b!.page);
  await sayChannel(b!.page, 'Tin một của B');
  await b!.page.waitForTimeout(1200);
  await sayChannel(b!.page, 'Tin hai của B');
  await openCity(c!.page);
  await api(a!.page, 'POST', '/api/city/blocks', { userId: c!.id });
  await openCity(a!.page);
  // 1. the GV renames B (and C, to see "Danh sách chặn")
  await api(g.page, 'PATCH', `/api/students/${b!.id}`, { displayName: 'Lê Thị Bích Ngọc', email: b!.email });
  await api(g.page, 'PATCH', `/api/students/${c!.id}`, { displayName: 'Phạm Văn Cường Mới', email: c!.email });
  // 2. A leaves and comes back
  await a!.page.getByRole('button', { name: 'Quay lại', exact: true }).click();
  await openCity(a!.page);
  await expect(nameTag(a!.page, 'Lê Thị Bích Ngọc')).toBeVisible();
  await nameTag(a!.page, 'Lê Thị Bích Ngọc').click();
  await expect(card(a!.page, 'Lê Thị Bích Ngọc')).toBeVisible();
  await a!.page.keyboard.press('Escape');
  await onlineButton(a!.page).click();
  await expect(playersDialog(a!.page).getByText('Lê Thị Bích Ngọc')).toBeVisible();
  await a!.page.keyboard.press('Escape');
  await openChannel(a!.page);
  const names = await channelList(a!.page).locator('.city-message__name').allInnerTexts();
  expect(names).toEqual(['Lê Thị Bích Ngọc', 'Lê Thị Bích Ngọc']);
  await optionsButton(a!.page).click();
  await menu(a!.page).getByRole('menuitem', { name: 'Danh sách chặn' }).click();
  await expect(blockedDialog(a!.page).getByText('Phạm Văn Cường Mới')).toBeVisible();
  await evidence(a!.page, 'TC-070', 1);
});
