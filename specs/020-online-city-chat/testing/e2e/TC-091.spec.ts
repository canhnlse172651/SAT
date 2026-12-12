import { expect, test } from '@playwright/test';
import { chatIcon, chatInput, chatTab, chatTexts, city, closeOpened, evidence, foldButton, openCity, startChat } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-7.10] TC-091 the round private button opens the panel on that tab with every message (also the ones received while folded), scrolled to the newest, focus on the tab, no round buttons', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(a!.page);
  await openCity(b!.page);
  await startChat(a!, b!);
  await chatInput(a!.page, 'Lê Bích').fill('Trước');
  await chatInput(a!.page, 'Lê Bích').press('Enter');
  await foldButton(a!.page).click();
  for (const m of ['Khi thu gọn 1', 'Khi thu gọn 2']) {
    await chatInput(b!.page, 'Trần An').fill(m);
    await chatInput(b!.page, 'Trần An').press('Enter');
    await b!.page.waitForTimeout(1150);
  }
  await chatIcon(a!.page).click();
  await expect(chatTab(a!.page)).toHaveAttribute('aria-selected', 'true');
  await expect.poll(() => chatTexts(a!.page)).toEqual(['Trước', 'Khi thu gọn 1', 'Khi thu gọn 2']);
  const list = a!.page.locator('#city-tabpanel-chat ol.city-messages');
  expect(await list.evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight)).toBeLessThan(4);
  await expect(chatTab(a!.page)).toBeFocused();
  await expect(a!.page.locator('[data-chat-icon]')).toHaveCount(0);
  await evidence(a!.page, 'TC-091', 1);
});
