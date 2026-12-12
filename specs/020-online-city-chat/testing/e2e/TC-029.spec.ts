import { expect, test } from '@playwright/test';
import { call, channelInput, channelTexts, chatInput, chatTab, chatTexts, city, closeOpened, evidence, openChannel, openCity, pageCid, startChat } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-5.2] TC-029 the server refuses a blank or 201-character message (400 CITY_MESSAGE_INVALID), nobody receives it, the UI shows "Tin nhắn phải có từ 1 đến 200 ký tự."', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b] } = await city(browser, ['', 'Lý Bình']);
  await openCity(a!.page);
  await openCity(b!.page);
  await startChat(a!, b!);
  await openChannel(b!.page);
  const cid = await pageCid(a!.page);
  const long = 'x'.repeat(201);
  for (const path of ['/api/city/channel', '/api/city/chat/messages']) {
    for (const text of ['   ', long]) {
      const r = await call(a!.page, 'POST', path, { cid, text });
      expect(r.status, `${path} ${text.length}`).toBe(400);
      expect(r.body.error.code).toBe('CITY_MESSAGE_INVALID');
    }
  }
  await b!.page.waitForTimeout(800);
  expect(await channelTexts(b!.page)).toEqual([]);
  // the UI line, when the server refuses (a request altered on the way)
  for (const [path, open, input] of [
    ['**/api/city/channel', () => openChannel(a!.page), channelInput(a!.page)],
    ['**/api/city/chat/messages', () => chatTab(a!.page).click(), chatInput(a!.page, 'Lý Bình')],
  ] as const) {
    await a!.page.route(path, (r) => r.continue({ postData: JSON.stringify({ ...JSON.parse(r.request().postData() ?? '{}'), text: long }) }));
    await open();
    await input.fill('Xin chào');
    await input.press('Enter');
    await expect(a!.page.getByText('Tin nhắn phải có từ 1 đến 200 ký tự.').first()).toBeVisible();
    await expect(input).toHaveValue('Xin chào');
    await a!.page.unroute(path);
    await evidence(a!.page, 'TC-029', path.includes('chat') ? 2 : 1);
  }
  expect(await chatTexts(b!.page).catch(() => [])).toEqual([]);
});
