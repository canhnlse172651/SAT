import { expect, test } from '@playwright/test';
import { api, call, card, channelTexts, city, closeOpened, evidence, inviteBox, nameTag, onlineButton, openChannel, openCity, pageCid, player, postAll, rawJoin, rawMove, row, state } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-8.4] TC-053 A who blocked B sees none of B\'s messages (old or new), no "Trò chuyện" for B anywhere (floating, card, list row — not even disabled), and never gets B\'s invitation', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b, c] } = await city(browser, ['Trần An', 'Lê Bích', 'Phạm Cường']);
  const B = { hv: b!, cid: await rawJoin(b!) };
  const C = { hv: c!, cid: await rawJoin(c!) };
  await postAll([B, C], ['B cũ 1', 'C 1']);
  await postAll([B], ['B cũ 2', 'B cũ 3']);
  await api(a!.page, 'POST', '/api/city/blocks', { userId: b!.id });
  // 1. A opens the channel
  await openCity(a!.page);
  await openChannel(a!.page);
  await expect.poll(() => channelTexts(a!.page)).toEqual(['C 1']);
  // 2. B sends a new one
  await postAll([B], ['B mới']);
  await a!.page.waitForTimeout(1500);
  expect(await channelTexts(a!.page)).toEqual(['C 1']);
  // 3. A stands next to B (both at the spawn; C walks away so only B's name is there): no "Trò chuyện" for B
  await rawMove(C, { x: -5.6, z: -7.2 });
  await expect.poll(async () => (await player(a!.page, b!.id))?.near, { timeout: 10_000 }).toBe(true);
  await a!.page.waitForTimeout(3000);
  await expect(a!.page.getByRole('button', { name: 'Trò chuyện với Lê Bích' })).toHaveCount(0);
  await expect(a!.page.locator('.city-tag__chat')).toHaveCount(0);
  // the player card of B (tap on B's floating name)
  await nameTag(a!.page, 'Lê Bích').click();
  await expect(card(a!.page, 'Lê Bích')).toBeVisible();
  await expect(card(a!.page, 'Lê Bích').getByRole('button', { name: /Trò chuyện/ })).toHaveCount(0);
  await evidence(a!.page, 'TC-053', 2);
  await card(a!.page, 'Lê Bích').getByRole('button', { name: 'Đóng', exact: true }).last().click();
  await expect(card(a!.page, 'Lê Bích')).toHaveCount(0);
  await onlineButton(a!.page).click();
  await expect(row(a!.page, b!.id)).toBeVisible();
  await expect(row(a!.page, b!.id).getByRole('button', { name: /Trò chuyện/, includeHidden: true })).toHaveCount(0);
  await a!.page.keyboard.press('Escape');
  await evidence(a!.page, 'TC-053', 1);
  // 4. B invites A
  const r = await call(b!.page, 'POST', '/api/city/invites', { cid: B.cid, to: a!.id });
  console.log('TC-053 invite', r.status, JSON.stringify(r.body));
  await a!.page.waitForTimeout(2000);
  await expect(inviteBox(a!.page)).toHaveCount(0);
  expect((await state(a!.page)).invite.in).toBeNull();
  void pageCid;
});
