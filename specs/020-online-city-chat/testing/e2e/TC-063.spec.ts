import { expect, test } from '@playwright/test';
import { chatInput, chatTexts, city, closeOpened, evidence, goOffline, openCity, startChat } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-9.6] TC-063 a message to a partner who lost the connection is not sent, stays in the input, "{B} đang mất kết nối. Tin nhắn chưa được gửi."', async ({ browser }) => {
  test.setTimeout(150_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(a!.page);
  await openCity(b!.page);
  await startChat(a!, b!);
  await goOffline(b!);
  await a!.page.waitForTimeout(2000);
  await chatInput(a!.page, 'Lê Bích').fill('Bạn còn đó không?');
  await chatInput(a!.page, 'Lê Bích').press('Enter');
  await expect(a!.page.getByText('Lê Bích đang mất kết nối. Tin nhắn chưa được gửi.').first()).toBeVisible();
  await expect(chatInput(a!.page, 'Lê Bích')).toHaveValue('Bạn còn đó không?');
  expect(await chatTexts(a!.page)).toEqual([]);
  await evidence(a!.page, 'TC-063', 1);
  await b!.ctx.setOffline(false);
});
