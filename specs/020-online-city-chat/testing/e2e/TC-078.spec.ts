import { expect, test } from '@playwright/test';
import { api, channelTexts, city, closeOpened, goOffline, openChannel, openCity, senders, state } from './helpers';

test.afterEach(closeOpened);

// 1 000 "Kênh chung" messages from 10 senders (each at most 1 / s and 20 / min — about 5 minutes) while the two receivers
// lose and regain the connection 50 times in all. Every receiver must show the messages without duplicates, in the
// sending order and without a gap; reconnection p95 ≤ 5 s.
test('[020:NFR-4] TC-078 1 000 messages through 50 connection losses: 0 duplicates, 0 lost, same order, reconnection p95 ≤ 5 s', async ({ browser }) => {
  test.setTimeout(900_000);
  const { g, hvs: [a, b] } = await city(browser, ['Nhận Một', 'Nhận Hai']);
  const from = await senders(browser, g.page, 10, 'Gửi');
  for (const hv of [a!, b!]) {
    await openCity(hv.page);
    await openChannel(hv.page);
  }
  let stop = false;
  const reconnect: number[] = [];
  const flapper = (async () => {
    for (let k = 0; k < 50 && !stop; k++) {
      const hv = k % 2 ? b! : a!;
      await goOffline(hv);
      await hv.page.waitForTimeout(1500);
      await hv.ctx.setOffline(false);
      const t0 = Date.now();
      await expect.poll(async () => (await state(hv.page)).connection, { timeout: 30_000, intervals: [100] }).toBe('online');
      reconnect.push(Date.now() - t0);
      await hv.page.waitForTimeout(2500);
    }
  })();
  // 1 000 numbered messages, round-robin, 1 per sender per 3,1 s (≤ 20 / min)
  let n = 0;
  while (n < 1000) {
    await Promise.all(from.map(async (s) => {
      const k = ++n;
      if (k > 1000) return;
      for (let tries = 0; tries < 5; tries++) {
        const r = await s.hv.page.request.fetch('/api/city/channel', { method: 'POST', data: { cid: s.cid, text: `#${String(k).padStart(4, '0')}` }, headers: { Origin: new URL(s.hv.page.url()).origin } });
        if (r.status() < 300) return;
        await s.hv.page.waitForTimeout(1500);
      }
      throw new Error(`message ${k} refused`);
    }));
    await a!.page.waitForTimeout(3100);
  }
  stop = true;
  await flapper;
  await a!.page.waitForTimeout(3000);
  const server = (await api(a!.page, 'GET', '/api/city/channel')).messages.map((m: any) => m.text);
  const seqs: string[][] = [];
  for (const hv of [a!, b!]) {
    const got = (await channelTexts(hv.page)).filter((t) => t.startsWith('#'));
    const nums = got.map((t) => Number(t.slice(1)));
    console.log('TC-078', hv.name, 'shown', got.length, 'first', nums[0], 'last', nums.at(-1));
    expect(new Set(got).size, 'duplicates').toBe(got.length);
    // 0 lost: every number 1 – 1 000 once (the senders post 10 at a time, so the server's order is the reference)
    expect([...nums].sort((x, y) => x - y)).toEqual(Array.from({ length: 1000 }, (_, i) => i + 1));
    seqs.push(got);
    expect(got.slice(-server.length)).toEqual(server.slice(-got.length));
  }
  expect(seqs[1], 'same order on every HV').toEqual(seqs[0]);
  const sorted = [...reconnect].sort((x, y) => x - y);
  const p95 = sorted[Math.ceil(sorted.length * 0.95) - 1]!;
  console.log('TC-078 reconnect', reconnect.length, 'p95', p95);
  expect(reconnect.length).toBe(50);
  expect(p95).toBeLessThanOrEqual(5000);
});
