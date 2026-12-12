import { expect, test } from '@playwright/test';
import { api, channelInput, channelTexts, city, closeOpened, evidence, openChannel, openCity, sendButton, within } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-4.5] TC-022 a message sent with Enter or "Gửi" clears the input and reaches A and B within 1 s in the same order; C (who blocked A) never sees it', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b, c] } = await city(browser, ['', '', '']);
  await api(c!.page, 'POST', '/api/city/blocks', { userId: a!.id });
  for (const hv of [a!, b!, c!]) {
    await openCity(hv.page);
    await openChannel(hv.page);
  }
  // 1. Enter
  await channelInput(a!.page).fill('Chào mọi người!');
  await channelInput(a!.page).press('Enter');
  const tA = await within(async () => (await channelTexts(a!.page)).at(-1) === 'Chào mọi người!', 3000, 25);
  const tB = await within(async () => (await channelTexts(b!.page)).at(-1) === 'Chào mọi người!', 3000, 25);
  await expect(channelInput(a!.page)).toHaveValue('');
  expect(tA).toBeLessThanOrEqual(1000);
  expect(tB).toBeLessThanOrEqual(1000);
  // 2. "Gửi" (after the 1 msg/s limit)
  await a!.page.waitForTimeout(1200);
  await channelInput(a!.page).fill('Tin thứ hai');
  await sendButton(a!.page).click();
  await within(async () => (await channelTexts(b!.page)).at(-1) === 'Tin thứ hai', 1500, 25);
  await expect(channelInput(a!.page)).toHaveValue('');
  expect(await channelTexts(a!.page)).toEqual(['Chào mọi người!', 'Tin thứ hai']);
  expect(await channelTexts(b!.page)).toEqual(['Chào mọi người!', 'Tin thứ hai']);
  await c!.page.waitForTimeout(1500);
  expect(await channelTexts(c!.page)).toEqual([]);
  await evidence(b!.page, 'TC-022', 1);
  await evidence(c!.page, 'TC-022', 2);
});
