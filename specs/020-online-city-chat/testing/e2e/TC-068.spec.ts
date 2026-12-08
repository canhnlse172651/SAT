import { expect, test } from '@playwright/test';
import { api, channelTexts, city, closeOpened, evidence, openChannel, openCity, player, sayChannel, startChat, within } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-10.5] TC-068 the GV locking B removes B from A within 2 s (AC-1.9) and ends their chat ("{B} đã rời cuộc trò chuyện."); B\'s channel messages stay', async ({ browser }) => {
  test.setTimeout(180_000);
  const { g, hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(a!.page);
  await openCity(b!.page);
  await sayChannel(b!.page, 'Tin của Bích');
  await startChat(a!, b!);
  // 1. the GV locks B (T11 action)
  await api(g.page, 'POST', `/api/students/${b!.id}/lock`);
  const t = await within(async () => !(await player(a!.page, b!.id)), 15_000, 25);
  console.log('TC-068 removed after', t);
  expect(t).toBeLessThanOrEqual(2000);
  await expect(a!.page.locator('#city-tabpanel-chat').getByText('Lê Bích đã rời cuộc trò chuyện.')).toBeVisible({ timeout: 2000 });
  await evidence(a!.page, 'TC-068', 1);
  await openChannel(a!.page);
  expect(await channelTexts(a!.page)).toEqual(['Tin của Bích']);
});
