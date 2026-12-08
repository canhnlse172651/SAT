import { expect, test } from '@playwright/test';
import { channelList, chatInput, chatList, chatTab, city, closeOpened, evidence, openChannel, openCity, sameHv, sayChannel, seen, startChat } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-13.5] TC-100 own messages: right, small right-aligned time above, rounded bright-green bubble with dark text, no visible "Bạn" / name / avatar; read as from "Bạn"; same after a reload and in a second browser', async ({ browser }) => {
  test.setTimeout(240_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(a!.page);
  await openCity(b!.page);
  await sayChannel(a!.page, 'Tin kênh của tôi');
  // rate limit 1 message/s per HV (channel + private): the private message must not follow the channel one within 1 s
  await a!.page.waitForTimeout(1150);
  await startChat(a!, b!);
  await chatInput(a!.page, 'Lê Bích').fill('Tin riêng của tôi');
  await chatInput(a!.page, 'Lê Bích').press('Enter');
  const check = async (li: import('@playwright/test').Locator, panelSel: string) => {
    await expect(li).toHaveClass(/city-message--mine/);
    const meta = li.locator('.city-message__meta');
    expect(await seen(meta)).toMatch(/^\d{2}:\d{2}$/);
    await expect(li.locator('.city-avatar')).toHaveCount(0);
    const bubble = li.locator('.city-message__text');
    expect(await bubble.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(196, 231, 143)');
    expect(await bubble.evaluate((el) => getComputedStyle(el).color)).toBe('rgb(27, 38, 16)');
    const p = (await li.page().locator(panelSel).boundingBox())!;
    const bb = (await bubble.boundingBox())!;
    expect(bb.x + bb.width).toBeGreaterThan(p.x + p.width * 0.75);
    const mr = await meta.evaluate((el) => {
      const r = document.createRange();
      r.selectNodeContents(el);
      const b = r.getBoundingClientRect();
      return { right: b.right, bottom: b.bottom };
    });
    expect(Math.abs(mr.right - (bb.x + bb.width)), 'time right-aligned with the bubble').toBeLessThanOrEqual(12);
    expect(mr.bottom, 'time above the bubble').toBeLessThanOrEqual(bb.y + 1);
    // read: "Bạn" is the sender for screen readers
    expect(await meta.innerText()).toContain('Bạn');
  };
  await chatTab(a!.page).click();
  await check(chatList(a!.page).first(), '#city-tabpanel-chat');
  await openChannel(a!.page);
  await check(channelList(a!.page).first(), '#city-tabpanel-channel');
  await evidence(a!.page, 'TC-100', 1);
  // 3. reload; second browser ("Dùng ở đây" there)
  await a!.page.reload();
  await openCity(a!.page);
  await openChannel(a!.page);
  await check(channelList(a!.page).first(), '#city-tabpanel-channel');
  const a2 = await sameHv(browser, a!);
  await openCity(a2.page);
  await openChannel(a2.page);
  await check(channelList(a2.page).first(), '#city-tabpanel-channel');
  await evidence(a2.page, 'TC-100', 2);
});
