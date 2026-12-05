import { expect, test } from '@playwright/test';
import { api, inviteFromList, channelTexts, city, closeOpened, evidence, inviteBox, openChannel, openCity, player, sayChannel } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-8.5] TC-054 the blocked B is not told: the invitation waits then "Lời mời đã hết hạn.", C still sees B\'s messages, A and B still see each other', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b, c] } = await city(browser, ['Trần An', 'Lê Bích', 'Phạm Cường']);
  await api(a!.page, 'POST', '/api/city/blocks', { userId: b!.id });
  for (const hv of [a!, b!, c!]) await openCity(hv.page);
  // 1. B invites A, waits 31 s
  await inviteFromList(b!.page, a!.id);
  await expect(b!.page.getByText('Đang chờ Trần An đồng ý…')).toBeVisible();
  await expect(inviteBox(a!.page)).toHaveCount(0);
  await evidence(b!.page, 'TC-054', 1);
  await b!.page.waitForTimeout(31_000);
  await expect(b!.page.getByText('Lời mời đã hết hạn.')).toBeVisible();
  await expect(b!.page.getByText('Đang chờ Trần An đồng ý…')).toHaveCount(0);
  // 2. B's channel message reaches C
  await openChannel(c!.page);
  await sayChannel(b!.page, 'Bích chào mọi người');
  await expect.poll(() => channelTexts(c!.page)).toEqual(['Bích chào mọi người']);
  // 3. A and B still see each other
  expect(await player(a!.page, b!.id)).toBeTruthy();
  expect(await player(b!.page, a!.id)).toBeTruthy();
  await evidence(b!.page, 'TC-054', 2);
});
