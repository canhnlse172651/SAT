import { expect, test } from '@playwright/test';
import { channelIcon, channelInput, channelTab, channelTexts, chatInput, chatTab, chatTexts, city, closeOpened, evidence, foldButton, guideTo, openCity, panel, startChat, state, village, waitWalk } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-7.5] TC-046 the private chat goes on while A walks far, uses "Kênh chung", drags and zooms; folding and coming back shows every message', async ({ browser }) => {
  test.setTimeout(240_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(a!.page);
  await openCity(b!.page);
  await startChat(a!, b!);
  // 1. A walks to the farthest place (the temple) without entering
  await guideTo(a!.page, 'Chùa');
  await waitWalk(a!.page, 90_000);
  expect(a!.page.url()).toMatch(/\/giai-tri$/);
  // 2. messages both ways
  await chatInput(a!.page, 'Lê Bích').fill('Mình ở chùa');
  await chatInput(a!.page, 'Lê Bích').press('Enter');
  await expect.poll(() => chatTexts(b!.page)).toEqual(['Mình ở chùa']);
  await chatInput(b!.page, 'Trần An').fill('Mình ở quảng trường');
  await chatInput(b!.page, 'Trần An').press('Enter');
  await expect.poll(() => chatTexts(a!.page)).toEqual(['Mình ở chùa', 'Mình ở quảng trường']);
  // 3. "Kênh chung" tab, a channel message; drag and zoom
  await channelTab(a!.page).click();
  await expect(panel(a!.page)).toBeVisible();
  await a!.page.waitForTimeout(1200);
  await channelInput(a!.page).fill('Chào cả nhà');
  await channelInput(a!.page).press('Enter');
  await expect.poll(() => channelTexts(a!.page)).toEqual(['Chào cả nhà']);
  const t0 = (await village(a!.page)).target;
  await a!.page.mouse.move(900, 300);
  await a!.page.mouse.down();
  for (let s = 1; s <= 10; s++) await a!.page.mouse.move(900 - s * 20, 300 + s * 10);
  await a!.page.mouse.up();
  await a!.page.waitForTimeout(500);
  expect((await village(a!.page)).target).not.toEqual(t0);
  const z0 = (await village(a!.page)).zoom;
  await a!.page.getByRole('button', { name: 'Thu nhỏ' }).click();
  await expect.poll(async () => (await village(a!.page)).zoom).not.toBe(z0);
  await chatInput(b!.page, 'Trần An').fill('Còn đó không?');
  await chatInput(b!.page, 'Trần An').press('Enter');
  await evidence(a!.page, 'TC-046', 1);
  // 4. fold, round "Kênh chung", then the private tab
  await foldButton(a!.page).click();
  await channelIcon(a!.page).click();
  await chatTab(a!.page).click();
  await expect.poll(() => chatTexts(a!.page)).toEqual(['Mình ở chùa', 'Mình ở quảng trường', 'Còn đó không?']);
  expect((await state(a!.page)).chat.ended).toBe(false);
  await evidence(a!.page, 'TC-046', 2);
});
