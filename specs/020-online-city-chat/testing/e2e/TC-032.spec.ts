import { expect, test } from '@playwright/test';
import { channelList, city, closeOpened, evidence, openChannel, openCity, sayChannel } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-5.5] TC-032 a message is plain text: no bold, link or image; Hanzi, pinyin, Vietnamese, emoji and inner spaces kept', async ({ browser }) => {
  test.setTimeout(150_000);
  const { hvs: [a, b] } = await city(browser, ['', '']);
  await openCity(a!.page);
  await openCity(b!.page);
  await openChannel(b!.page);
  const text = '<b>đậm</b> https://vd.com <img src=x> 学习 xué xí   cách 😀';
  await sayChannel(a!.page, text);
  const msg = channelList(b!.page).last().locator('.city-message__text');
  await expect(msg).toHaveText(text, { useInnerText: true });
  expect(await msg.innerText()).toBe(text);
  await expect(msg.locator('b, a, img')).toHaveCount(0);
  await expect(channelList(b!.page).last().locator('a, img, b')).toHaveCount(0);
  await evidence(b!.page, 'TC-032', 1);
});
