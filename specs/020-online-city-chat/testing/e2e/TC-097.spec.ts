import { expect, test } from '@playwright/test';
import { api, channelInput, channelTab, chatInput, chatTab, city, closeOpened, evidence, menu, openCity, optionsButton, pageCid, panel, postAll, senders, startChat } from './helpers';

test.afterEach(closeOpened);

const badge = (loc: import('@playwright/test').Locator) => loc.locator('.city-tab__badge');

test('[020:AC-13.2] TC-097 switching tabs changes the content within 100 ms without moving or resizing the panel; each tab keeps its note, scroll, typed text, menu items and badge', async ({ browser }) => {
  test.setTimeout(240_000);
  const { g, hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await postAll(await senders(browser, g.page, 3), Array.from({ length: 30 }, (_, i) => `Tin ${i + 1}`));
  await openCity(a!.page);
  await openCity(b!.page);
  await startChat(a!, b!);
  const bCid = await pageCid(b!.page);
  await chatInput(a!.page, 'Lê Bích').fill('riêng');
  await channelTab(a!.page).click();
  await channelInput(a!.page).fill('kênh');
  for (let i = 0; i < 2; i++) {
    await api(b!.page, 'POST', '/api/city/chat/messages', { cid: bCid, text: `riêng ${i}` });
    await b!.page.waitForTimeout(1100);
  }
  await expect(badge(chatTab(a!.page))).toHaveText('2');
  // 1.
  const box0 = (await panel(a!.page).boundingBox())!;
  const ms = await a!.page.evaluate(async () => {
    const tab = document.querySelector<HTMLButtonElement>('button[role="tab"][data-tab="chat"]')!;
    const t0 = performance.now();
    tab.click();
    for (;;) {
      const p = document.getElementById('city-tabpanel-chat');
      if (p && !p.hidden) return performance.now() - t0;
      await new Promise((r) => requestAnimationFrame(r));
    }
  });
  console.log('TC-097 switch ms', ms.toFixed(1));
  expect(ms).toBeLessThanOrEqual(100);
  const box1 = (await panel(a!.page).boundingBox())!;
  for (const k of ['x', 'y', 'width', 'height'] as const) expect(Math.abs(box1[k] - box0[k]), k).toBeLessThanOrEqual(1);
  // 2.
  await expect(a!.page.locator('#city-tabpanel-chat .city-panel__note')).toHaveText('Cuộc trò chuyện này không được lưu lại.');
  const list = a!.page.locator('#city-tabpanel-chat ol.city-messages');
  expect(await list.evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight)).toBeLessThan(4);
  await expect(chatInput(a!.page, 'Lê Bích')).toHaveValue('riêng');
  await expect(badge(chatTab(a!.page))).toHaveCount(0);
  expect(await a!.page.evaluate(() => (document.activeElement as HTMLElement)?.getAttribute('data-tab'))).toBe('chat');
  await optionsButton(a!.page).click();
  expect(await menu(a!.page).getByRole('menuitem').allInnerTexts()).toEqual(['Chặn', 'Kết thúc']);
  await a!.page.keyboard.press('Escape');
  await evidence(a!.page, 'TC-097', 1);
  // 3.
  await channelTab(a!.page).click();
  await expect(channelInput(a!.page)).toHaveValue('kênh');
  await api(b!.page, 'POST', '/api/city/chat/messages', { cid: bCid, text: 'riêng 3' });
  await expect(badge(chatTab(a!.page))).toHaveText('1');
});
