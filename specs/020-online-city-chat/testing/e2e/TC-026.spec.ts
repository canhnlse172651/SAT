import { expect, test } from '@playwright/test';
import { channelTexts, city, closeOpened, evidence, openChannel, openCity, sayChannel, state } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-4.9] TC-026 a "Kênh chung" message makes no speech bubble on the map, it is only in the panel', async ({ browser }) => {
  test.setTimeout(150_000);
  const { hvs: [a, b] } = await city(browser, ['', '']);
  await openCity(a!.page);
  await openCity(b!.page);
  await sayChannel(b!.page, 'Xin chào cả thành phố');
  const bubbles: string[][] = [];
  for (let k = 0; k < 10; k++) {
    bubbles.push((await state(a!.page)).bubbles);
    await a!.page.waitForTimeout(300);
  }
  expect(bubbles.flat()).toEqual([]);
  await expect(a!.page.locator('.city-bubble')).toHaveCount(0);
  await openChannel(a!.page);
  expect(await channelTexts(a!.page)).toEqual(['Xin chào cả thành phố']);
  await evidence(a!.page, 'TC-026', 1);
});
