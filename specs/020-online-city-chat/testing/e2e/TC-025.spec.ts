import { expect, test } from '@playwright/test';
import { api, channelTexts, city, closeOpened, evidence, openChannel, openCity, postAll, resetClock, senders } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-4.8] TC-025 a message lives 24 h: present at T + 23 h 59 min, gone from the open panel 2 min later, never served again', async ({ browser }) => {
  test.setTimeout(240_000);
  const { g, hvs: [a, b] } = await city(browser, ['', '']);
  try {
    const from = await senders(browser, g.page, 1);
    await postAll(from, ['Tin lúc T']);
    // 1. T + 23 h 59 min
    await api(g.page, 'POST', '/api/dev/clock', { advanceMs: (23 * 60 + 59) * 60_000 });
    await openCity(a!.page);
    await openChannel(a!.page);
    await expect.poll(() => channelTexts(a!.page)).toEqual(['Tin lúc T']);
    // 2. + 2 min, no reload
    await api(g.page, 'POST', '/api/dev/clock', { advanceMs: 2 * 60_000 });
    await expect.poll(() => channelTexts(a!.page), { timeout: 70_000 }).toEqual([]);
    await evidence(a!.page, 'TC-025', 1);
    // 3. B opens S26; the API does not return it
    await openCity(b!.page);
    await openChannel(b!.page);
    await b!.page.waitForTimeout(800);
    expect(await channelTexts(b!.page)).toEqual([]);
    const r = await api(b!.page, 'GET', '/api/city/channel');
    expect(r.messages.map((m: any) => m.text)).not.toContain('Tin lúc T');
  } finally {
    await resetClock(g.page);
  }
});
