import { expect, test } from '@playwright/test';
import { blockAsk, blockedDialog, channelTab, chatTab, city, closeOpened, evidence, menu, openCity, optionsButton, startChat, village } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-13.3] TC-098 "Tùy chọn" opens just below its button: "Danh sách chặn" on "Kênh chung"; "Chặn", "Kết thúc" on the private tab; Esc / the button / a tap outside only close it; only "Chặn" once ended', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(a!.page);
  await openCity(b!.page);
  await startChat(a!, b!);
  // 1.
  await channelTab(a!.page).click();
  await optionsButton(a!.page).click();
  const ob = (await optionsButton(a!.page).boundingBox())!;
  const mb = (await menu(a!.page).boundingBox())!;
  expect(mb.y).toBeGreaterThanOrEqual(ob.y + ob.height - 2);
  expect(mb.y - (ob.y + ob.height)).toBeLessThan(24);
  expect(await menu(a!.page).getByRole('menuitem').allInnerTexts()).toEqual(['Danh sách chặn']);
  await menu(a!.page).getByRole('menuitem', { name: 'Danh sách chặn' }).click();
  await expect(menu(a!.page)).toHaveCount(0);
  await expect(blockedDialog(a!.page)).toBeVisible();
  await a!.page.keyboard.press('Escape');
  // 2.
  await chatTab(a!.page).click();
  await optionsButton(a!.page).click();
  expect(await menu(a!.page).getByRole('menuitem').allInnerTexts()).toEqual(['Chặn', 'Kết thúc']);
  await a!.page.keyboard.press('Escape');
  await expect(menu(a!.page)).toHaveCount(0);
  await expect(optionsButton(a!.page)).toBeFocused();
  await optionsButton(a!.page).click();
  await optionsButton(a!.page).click();
  await expect(menu(a!.page)).toHaveCount(0);
  await optionsButton(a!.page).click();
  const before = await village(a!.page);
  const vp = a!.page.viewportSize()!;
  await a!.page.mouse.click(vp.width - 200, vp.height / 2);
  await expect(menu(a!.page)).toHaveCount(0);
  await a!.page.waitForTimeout(600);
  const after = await village(a!.page);
  expect(after.goal).toEqual(before.goal);
  expect(after.player.walking).toBe(false);
  expect(await a!.page.getByRole('dialog').count()).toBe(0);
  await optionsButton(a!.page).click();
  await menu(a!.page).getByRole('menuitem', { name: 'Chặn' }).click();
  await expect(blockAsk(a!.page, 'Lê Bích')).toBeVisible();
  await blockAsk(a!.page, 'Lê Bích').getByRole('button', { name: 'Hủy' }).click();
  await evidence(a!.page, 'TC-098', 1);
  // 3.
  await optionsButton(b!.page).click();
  await menu(b!.page).getByRole('menuitem', { name: 'Kết thúc' }).click();
  await b!.page.getByRole('alertdialog').getByRole('button', { name: 'Kết thúc' }).click();
  await a!.page.waitForTimeout(800);
  await optionsButton(a!.page).click();
  expect(await menu(a!.page).getByRole('menuitem').allInnerTexts()).toEqual(['Chặn']);
});
