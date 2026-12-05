import { expect, test } from '@playwright/test';
import { channelInput, channelTexts, chatInput, chatTab, chatTexts, city, closeOpened, evidence, openChannel, openCity, startChat } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-5.6] TC-033 a send that fails keeps the text, shows nothing as sent and says "Không gửi được tin nhắn. Vui lòng thử lại." — channel and private chat', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b] } = await city(browser, ['', 'Mai Lan']);
  await openCity(a!.page);
  await openCity(b!.page);
  await startChat(a!, b!);
  const cases = [
    ['**/api/city/channel', () => openChannel(a!.page), channelInput(a!.page), () => channelTexts(a!.page)],
    ['**/api/city/chat/messages', () => chatTab(a!.page).click(), chatInput(a!.page, 'Mai Lan'), () => chatTexts(a!.page)],
  ] as const;
  for (const [path, open, input, texts] of cases) {
    await a!.page.route(path, (r) =>
      r.request().method() === 'POST'
        ? r.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: { code: 'INTERNAL', message: 'x', requestId: 'qa' } }) })
        : r.continue(),
    );
    await open();
    await input.fill('Thử gửi');
    await input.press('Enter');
    await expect(a!.page.getByText('Không gửi được tin nhắn. Vui lòng thử lại.').first()).toBeVisible();
    await expect(input).toHaveValue('Thử gửi');
    expect(await texts()).not.toContain('Thử gửi');
    await evidence(a!.page, 'TC-033', path.includes('chat') ? 2 : 1);
    await a!.page.unroute(path);
  }
});
