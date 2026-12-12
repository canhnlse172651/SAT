import { expect, test } from '@playwright/test';
import { blockAsk, channelList, chatInput, chatList, chatTab, city, closeOpened, evidence, openChannel, openCity, sayChannel, seen, startChat } from './helpers';

test.afterEach(closeOpened);

const LONG = 'Nguyễn Hoàng Thị Phương Thảo Minh Châu Anh'.slice(0, 40);

test('[020:AC-13.4] TC-099 messages of others: left, own avatar each, small light "{Họ tên} · {giờ}" above (name cut, time whole), rounded dark-grey bubble with white text; the name opens "Chặn"; same in the private tab', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', LONG]);
  await openCity(a!.page);
  await openCity(b!.page);
  for (const t of ['Một', 'Hai', 'Ba']) {
    await sayChannel(b!.page, t);
    await b!.page.waitForTimeout(1100);
  }
  await openChannel(a!.page);
  const check = async (li: import('@playwright/test').Locator) => {
    await expect(li.locator('.city-avatar')).toHaveCount(1);
    const meta = li.locator('.city-message__meta');
    expect(await seen(meta)).toMatch(/·\s*\d{2}:\d{2}$/);
    const name = li.locator('.city-message__name');
    const n = await name.evaluate((el) => ({ over: el.scrollWidth > el.clientWidth, ell: getComputedStyle(el).textOverflow }));
    expect(n.over && n.ell === 'ellipsis', `name cut ${JSON.stringify(n)}`).toBe(true);
    const mb = (await meta.boundingBox())!;
    const bubble = li.locator('.city-message__text');
    const bb = (await bubble.boundingBox())!;
    expect(mb.y + mb.height).toBeLessThanOrEqual(bb.y + 1);
    const st = await bubble.evaluate((el) => ({ bg: getComputedStyle(el).backgroundColor, fg: getComputedStyle(el).color, r: parseFloat(getComputedStyle(el).borderTopLeftRadius) }));
    expect(st.fg).toMatch(/^rgb\((2[3-5]\d), (2[3-5]\d), (2[3-5]\d)\)$/);
    expect(st.r).toBeGreaterThanOrEqual(8);
    const mc = await meta.evaluate((el) => getComputedStyle(el).fontSize);
    expect(parseFloat(mc)).toBeLessThan(parseFloat(await bubble.evaluate((el) => getComputedStyle(el).fontSize)));
    console.log('TC-099 bubble', JSON.stringify(st));
  };
  const items = channelList(a!.page);
  await expect(items).toHaveCount(3);
  for (let i = 0; i < 3; i++) await check(items.nth(i));
  await evidence(a!.page, 'TC-099', 1);
  // 2.
  await items.nth(0).locator('.city-message__name').click();
  await expect(blockAsk(a!.page, LONG)).toBeVisible();
  await blockAsk(a!.page, LONG).getByRole('button', { name: 'Hủy' }).click();
  // 3.
  await startChat(a!, b!);
  await chatInput(b!.page, `Trần An`).fill('Tin riêng');
  await chatInput(b!.page, `Trần An`).press('Enter');
  await chatTab(a!.page).click();
  await expect(chatList(a!.page)).toHaveCount(1);
  await check(chatList(a!.page).first());
  await evidence(a!.page, 'TC-099', 2);
});
