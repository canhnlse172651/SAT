import { expect, test } from '@playwright/test';
import { api, channelInput, channelTexts, city, closeOpened, evidence, openChannel, openCity, panel } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-5.3] TC-030 banned words (any case, without marks) become "***" for everyone and in storage, with a note to the sender; a longer word containing one is kept', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b] } = await city(browser, ['', '']);
  for (const hv of [a!, b!]) {
    await openCity(hv.page);
    await openChannel(hv.page);
  }
  const sent = ['Bạn VCL thật', 'dm ơi', 'Oc Cho quá', 'fuck', 'vclass'];
  const want = ['Bạn *** thật', '*** ơi', '*** quá', '***', 'vclass'];
  for (let i = 0; i < sent.length; i++) {
    await channelInput(a!.page).fill(sent[i]!);
    await channelInput(a!.page).press('Enter');
    await expect.poll(() => channelTexts(b!.page)).toEqual(want.slice(0, i + 1));
    if (i === 0) {
      await expect(a!.page.getByText('Một số từ không phù hợp đã được thay bằng ***.')).toBeVisible();
      await evidence(a!.page, 'TC-030', 1);
    }
    await a!.page.waitForTimeout(1200);
  }
  expect(await channelTexts(a!.page)).toEqual(want);
  const stored = (await api(b!.page, 'GET', '/api/city/channel')).messages.map((m: any) => m.text);
  expect(stored).toEqual(want);
  await evidence(b!.page, 'TC-030', 2);
});
