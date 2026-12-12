import { expect, test } from '@playwright/test';
import { channelTexts, city, closeOpened, evidence, openChannel, openCity, postAll, rawJoin, senders } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-4.7] TC-024 scrolled up: a new message does not scroll, "Có tin nhắn mới" brings the latest; at the end new messages scroll in', async ({ browser }) => {
  test.setTimeout(240_000);
  const { g, hvs: [a, b] } = await city(browser, ['', '']);
  const from = await senders(browser, g.page, 3);
  await postAll(from, Array.from({ length: 30 }, (_, i) => `Tin số ${i + 1}`));
  const bS = { hv: b!, cid: await rawJoin(b!) };
  await openCity(a!.page);
  await openChannel(a!.page);
  const list = a!.page.locator('#city-tabpanel-channel ol.city-messages');
  const atEnd = () => list.evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight < 4);
  await expect.poll(atEnd).toBe(true);
  // 1. scroll up
  await list.hover();
  await a!.page.mouse.wheel(0, -1500);
  await a!.page.waitForTimeout(500);
  const top = await list.evaluate((el) => el.scrollTop);
  expect(await atEnd()).toBe(false);
  // 2. B sends
  await postAll([bS], ['Tin mới 1']);
  await expect.poll(async () => (await channelTexts(a!.page)).at(-1)).toBe('Tin mới 1');
  await a!.page.waitForTimeout(400);
  expect(await list.evaluate((el) => el.scrollTop), 'no auto-scroll').toBe(top);
  const fresh = a!.page.getByRole('button', { name: 'Có tin nhắn mới' });
  await expect(fresh).toBeVisible();
  await evidence(a!.page, 'TC-024', 1);
  // 3. "Có tin nhắn mới"
  await fresh.click();
  await expect.poll(atEnd).toBe(true);
  // 4. B sends while A is at the end
  await a!.page.waitForTimeout(1200);
  await postAll([bS], ['Tin mới 2']);
  await expect.poll(async () => (await channelTexts(a!.page)).at(-1)).toBe('Tin mới 2');
  await expect.poll(atEnd).toBe(true);
  await evidence(a!.page, 'TC-024', 2);
});
