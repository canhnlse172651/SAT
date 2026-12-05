import { expect, test } from '@playwright/test';
import { channelInput, chatInput, chatTab, city, closeOpened, evidence, openChannel, openCity, startChat } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-5.1] TC-028 input rules: blanks keep "Gửi" off, 250 pasted characters are cut to 200 ("200/200"), the counter counts visible characters — channel and private chat', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b] } = await city(browser, ['', 'Hà Thu']);
  await openCity(a!.page);
  await openCity(b!.page);
  await startChat(a!, b!);
  const count = (tab: string) => a!.page.locator(`#city-tabpanel-${tab} .city-input__count`);
  const send = (tab: string) => a!.page.locator(`#city-tabpanel-${tab} button.city-send`);
  for (const [tab, input] of [['channel', channelInput(a!.page)], ['chat', chatInput(a!.page, 'Hà Thu')]] as const) {
    if (tab === 'channel') await openChannel(a!.page);
    else await chatTab(a!.page).click();
    // 1. three blanks
    await input.click();
    await input.fill('');
    await a!.page.keyboard.type('   ');
    await expect(send(tab)).toBeDisabled();
    // 2. paste 250 characters
    await input.fill('');
    await input.evaluate((el: HTMLInputElement) => {
      const dt = new DataTransfer();
      dt.setData('text/plain', 'a'.repeat(250));
      el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
    });
    await a!.page.keyboard.insertText('a'.repeat(250));
    await expect(input).toHaveValue('a'.repeat(200));
    await expect(count(tab)).toHaveText('200/200');
    // 3. "你好 xin chào 😀": one per visible character
    await input.fill('');
    const parts = ['你', '好', ' ', 'x', 'i', 'n', ' ', 'c', 'h', 'à', 'o', ' ', '😀'];
    for (let i = 0; i < parts.length; i++) {
      await a!.page.keyboard.insertText(parts[i]!);
      await expect(count(tab)).toHaveText(`${i + 1}/200`);
    }
    await evidence(a!.page, 'TC-028', tab);
  }
});
