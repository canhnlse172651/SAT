import { expect, test } from '@playwright/test';
import { api, channelIcon, chatIcon, chatTab, city, closeOpened, evidence, foldButton, menu, openCity, optionsButton, pageCid, startChat } from './helpers';

test.afterEach(closeOpened);

const badge = (loc: import('@playwright/test').Locator) => loc.locator('.city-round__badge, .city-tab__badge');

test('[020:AC-7.11] TC-092 the private unread badge: "3" on the round button, "5" on the tab, 0 once chosen, "1" for the end line, "99+"', async ({ browser }) => {
  test.setTimeout(300_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(a!.page);
  await openCity(b!.page);
  await startChat(a!, b!);
  const bCid = await pageCid(b!.page);
  const say = async (n: number) => {
    for (let i = 0; i < n; i++) {
      await api(b!.page, 'POST', '/api/city/chat/messages', { cid: bCid, text: `B ${Date.now()}` });
      await b!.page.waitForTimeout(1100);
    }
  };
  await foldButton(a!.page).click();
  // 1.
  await say(3);
  await expect(badge(chatIcon(a!.page))).toHaveText('3');
  // 2.
  await channelIcon(a!.page).click();
  await say(2);
  await expect(badge(chatTab(a!.page))).toHaveText('5');
  // 3.
  await chatTab(a!.page).click();
  await expect(badge(chatTab(a!.page))).toHaveCount(0);
  await foldButton(a!.page).click();
  await expect(badge(chatIcon(a!.page))).toHaveCount(0);
  // 5. 100 messages of B while folded (rate 1 / s, 20 / min: about 5 minutes)
  test.setTimeout(600_000);
  for (let i = 0; i < 100; i++) {
    const r = await b!.page.request.fetch('/api/city/chat/messages', { method: 'POST', data: { cid: bCid, text: `m${i}` }, headers: { Origin: new URL(b!.page.url()).origin } });
    if (r.status() === 429) {
      const w = (await r.json()).error.details?.waitSeconds ?? 1;
      await b!.page.waitForTimeout(w * 1000 + 100);
      i--;
      continue;
    }
    await b!.page.waitForTimeout(1050);
  }
  await expect(badge(chatIcon(a!.page))).toHaveText('99+');
  await evidence(a!.page, 'TC-092', 1);
  // 4. B ends: the end line counts 1 (after reading)
  await chatIcon(a!.page).click();
  await foldButton(a!.page).click();
  await optionsButton(b!.page).click();
  await menu(b!.page).getByRole('menuitem', { name: 'Kết thúc' }).click();
  await b!.page.getByRole('alertdialog').getByRole('button', { name: 'Kết thúc' }).click();
  await expect(badge(chatIcon(a!.page))).toHaveText('1');
  await evidence(a!.page, 'TC-092', 2);
});
