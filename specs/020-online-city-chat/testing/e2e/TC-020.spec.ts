import { expect, test } from '@playwright/test';
import { api, call, channelList, city, closeOpened, evidence, hvOf, openChannel, openCity, postAll, rawJoin, resetClock, seen, senders } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-4.3] TC-020 "Kênh chung" shows exactly the 50 latest messages of 24 h, oldest first, with time, avatar + Họ tên of others, A\'s own without a visible name', async ({ browser }) => {
  test.setTimeout(300_000);
  const { g, hvs: [a] } = await city(browser, ['Nguyễn Văn An']);
  const from = await senders(browser, g.page, 6);
  // 5 messages yesterday 23:50 VN (dev clock)
  const now = new Date((await api(g.page, 'POST', '/api/dev/clock', { advanceMs: 0 })).now).getTime();
  const vn = new Date(now + 7 * 3600_000);
  const y2350 = Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() - 1, 23, 50) - 7 * 3600_000;
  await api(g.page, 'POST', '/api/dev/clock', { advanceMs: y2350 - now });
  await postAll(from.slice(0, 5), [1, 2, 3, 4, 5].map((i) => `Hôm qua ${i}`));
  await resetClock(g.page);
  // 55 today: 54 from the senders + 1 from A
  const today = Array.from({ length: 54 }, (_, i) => `Hôm nay ${i + 1}`);
  await postAll(from, today.slice(0, 30));
  const aCid = await rawJoin(a!);
  await api(a!.page, 'POST', '/api/city/channel', { cid: aCid, text: 'Tin của A' });
  await postAll(from, today.slice(30));
  await a!.page.evaluate(() => (window as any).__es?.close());
  for (const s of from) await call(s.hv.page, 'GET', '/api/health');
  // 1. A opens S26 and the panel
  await a!.page.goto('about:blank');
  await openCity(a!.page);
  await openChannel(a!.page);
  const items = channelList(a!.page);
  await expect(items).toHaveCount(50);
  const texts = await items.locator('.city-message__text').allInnerTexts();
  const all = ['Hôm qua 1', 'Hôm qua 2', 'Hôm qua 3', 'Hôm qua 4', 'Hôm qua 5', ...today.slice(0, 30), 'Tin của A', ...today.slice(30)];
  expect(texts).toEqual(all.slice(-50));
  // 2. each message: text + time; others with avatar + Họ tên; A's without a visible name
  for (let i = 0; i < 50; i++) {
    const li = items.nth(i);
    const meta = await seen(li.locator('.city-message__meta'));
    const mine = (await li.getAttribute('class'))!.includes('city-message--mine');
    if (mine) {
      expect(texts[i]).toBe('Tin của A');
      expect(meta, 'own: time only').toMatch(/^\d{2}:\d{2}$/);
      expect(meta).not.toContain('Bạn');
      await expect(li.locator('.city-avatar')).toHaveCount(0);
    } else {
      expect(meta).toMatch(/^Người gửi \d\s*·\s*(\d{2}:\d{2}|\d{2}\/\d{2} \d{2}:\d{2})$/);
      await expect(li.locator('.city-avatar')).toHaveCount(1);
    }
    const isToday = texts[i]!.startsWith('Hôm nay') || mine;
    if (isToday) expect(meta).toMatch(/(^|·\s*)\d{2}:\d{2}$/);
    else expect(meta).toMatch(/\d{2}\/\d{2} \d{2}:\d{2}$/);
  }
  // accessibility tree: A's message read with "Bạn"
  const own = items.filter({ hasText: 'Tin của A' });
  expect(await own.locator('.city-message__meta').innerText()).toContain('Bạn');
  await evidence(a!.page, 'TC-020', 1);
  void hvOf;
});
