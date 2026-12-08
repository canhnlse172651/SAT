import { expect, test } from '@playwright/test';
import { api, channelIcon, channelTab, chatTab, city, closeOpened, evidence, foldButton, inviteBox, inviteFromList, openCity, postAll, rawJoin, senders, state } from './helpers';

test.afterEach(closeOpened);

const badge = (loc: import('@playwright/test').Locator) => loc.locator('.city-round__badge, .city-tab__badge');

test('[020:AC-4.6] TC-023 the unread badge counts new messages of non-blocked senders while folded: none for old ones, "3", 0 on open, "1", "99+", "2" on the tab', async ({ browser }) => {
  test.setTimeout(360_000);
  const { g, hvs: [a, b, c, d] } = await city(browser, ['', '', '', '']);
  // 5 earlier messages; A blocked C
  const old = await senders(browser, g.page, 1, 'Cũ');
  await postAll(old, ['c1', 'c2', 'c3', 'c4', 'c5']);
  await api(a!.page, 'POST', '/api/city/blocks', { userId: c!.id });
  const bS = { hv: b!, cid: await rawJoin(b!) };
  const cS = { hv: c!, cid: await rawJoin(c!) };
  await openCity(a!.page);
  // 1. no badge
  await a!.page.waitForTimeout(1000);
  await expect(badge(channelIcon(a!.page))).toHaveCount(0);
  // 2. B sends 3, C sends 1
  await postAll([bS, cS], ['b1', 'cX']);
  await postAll([bS], ['b2', 'b3']);
  await expect(badge(channelIcon(a!.page))).toHaveText('3');
  await expect(channelIcon(a!.page)).toHaveAccessibleName('Kênh chung, 3 tin nhắn mới');
  // 3. open → 0; fold; B sends 1 → "1"
  await channelIcon(a!.page).click();
  await expect(channelTab(a!.page)).toHaveAttribute('aria-selected', 'true');
  await expect(badge(channelTab(a!.page))).toHaveCount(0);
  await foldButton(a!.page).click();
  await a!.page.waitForTimeout(1200);
  await postAll([bS], ['b4']);
  await expect(badge(channelIcon(a!.page))).toHaveText('1');
  // 4. 120 messages while folded (6 senders: B is limited to 20 messages / minute)
  const many = await senders(browser, g.page, 6, 'Nhiều');
  await postAll(many, Array.from({ length: 120 }, (_, i) => `m${i + 1}`));
  await expect(badge(channelIcon(a!.page))).toHaveText('99+');
  await evidence(a!.page, 'TC-023', 1);
  // 5. open, start a private chat with D (the panel shows its tab), B sends 2, then A chooses "Kênh chung"
  await channelIcon(a!.page).click();
  await openCity(d!.page);
  await inviteFromList(a!.page, d!.id);
  await inviteBox(d!.page).getByRole('button', { name: 'Đồng ý' }).click();
  await expect(chatTab(a!.page)).toHaveAttribute('aria-selected', 'true');
  await a!.page.waitForTimeout(1200);
  await postAll([bS], ['b5', 'b6']);
  await expect(badge(channelTab(a!.page))).toHaveText('2');
  await evidence(a!.page, 'TC-023', 2);
  await channelTab(a!.page).click();
  await expect(badge(channelTab(a!.page))).toHaveCount(0);
  // [data-city] is written every 200 ms (test-cases.md "Đã xây": wait up to 600 ms before reading)
  await expect.poll(async () => (await state(a!.page)).channel.unread, { timeout: 1000 }).toBe(0);
});
