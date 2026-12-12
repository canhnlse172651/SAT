import { expect, test } from '@playwright/test';
import { onlineButton, row, playersDialog, blockAsk, blockedDialog, card, city, closeOpened, evidence, menu, nameTag, openChannel, openCity, optionsButton } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-8.7] TC-056 "Danh sách chặn": "Bạn chưa chặn ai." first; after blocking B then C it lists C then B, each with "Bỏ chặn"', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b, c] } = await city(browser, ['Trần An', 'Lê Bích', 'Phạm Cường']);
  for (const hv of [a!, b!, c!]) await openCity(hv.page);
  const openList = async () => {
    await openChannel(a!.page);
    await optionsButton(a!.page).click();
    await menu(a!.page).getByRole('menuitem', { name: 'Danh sách chặn' }).click();
    await expect(blockedDialog(a!.page)).toBeVisible();
  };
  await openList();
  await expect(blockedDialog(a!.page).getByText('Bạn chưa chặn ai.', { exact: true })).toBeVisible();
  await evidence(a!.page, 'TC-056', 1);
  await a!.page.keyboard.press('Escape');
  console.log('TC-056 block list open after Escape:', await blockedDialog(a!.page).count());
  if (await blockedDialog(a!.page).count()) await blockedDialog(a!.page).getByRole('button', { name: 'Đóng' }).first().click();
  for (const [name, id] of [['Lê Bích', b!.id], ['Phạm Cường', c!.id]]) {
    await onlineButton(a!.page).click();
    await row(a!.page, id!).getByRole('button', { name: 'Chặn', exact: true }).click();
    await blockAsk(a!.page, name).getByRole('button', { name: 'Chặn', exact: true }).click();
    await a!.page.waitForTimeout(1100);
    if (await playersDialog(a!.page).isVisible()) await a!.page.keyboard.press('Escape');
  }
  await openList();
  const rows = blockedDialog(a!.page).locator('li');
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0)).toContainText('Phạm Cường');
  await expect(rows.nth(1)).toContainText('Lê Bích');
  for (const i of [0, 1]) await expect(rows.nth(i).getByRole('button', { name: 'Bỏ chặn' })).toBeVisible();
  await evidence(a!.page, 'TC-056', 2);
});
