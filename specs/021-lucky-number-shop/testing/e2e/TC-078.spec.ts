import { expect, test } from '@playwright/test';
import { call, closeOpened, newHv, openLucky, reqId, serverNow, setVnTimeOn, state, sweep, waitLoaded, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:NFR-4] TC-078 countdown within 1 s with a device clock 10 min off; purchases around 20:00:00 counted by the server clock', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await wallet(page, 5000);
  await openLucky(page);
  // 1. device clock +10 min
  await page.clock.install({ time: new Date(Date.now() + 10 * 60_000) });
  await page.reload();
  await waitLoaded(page);
  const drawAt = new Date((await state(page)).open.drawAt).getTime();
  const shown = Number(await page.locator('.lucky-draw__left').getAttribute('data-left'));
  const left = drawAt - (await serverNow(page));
  console.log('left', left, 'shown', shown);
  expect(Math.abs(shown - left)).toBeLessThanOrEqual(1000);
  // 2. 50 purchases 19:59:58 – 20:00:02 (server clock), one number each, for that day's draw
  const day = (await state(page)).open.day as string;
  const target = await setVnTimeOn(page, day, '19:59:58');
  const offset = (await serverNow(page)) - Date.now(); // server = local + offset
  const draw = target + 2000;
  const sent: Promise<{ n: number; t0: number; t1: number; status: number; code?: string }>[] = [];
  for (let i = 0; i < 50; i++) {
    const n = i + 1;
    sent.push((async () => {
      const t0 = Date.now() + offset;
      const r = await call(page, 'POST', '/api/lucky/tickets', { day, numbers: [n], requestId: reqId() });
      return { n, t0, t1: Date.now() + offset, status: r.status, code: r.body?.error?.code };
    })());
    await page.waitForTimeout(80);
  }
  const res = await Promise.all(sent);
  const before = res.filter((r) => r.t1 < draw);
  const after = res.filter((r) => r.t0 >= draw);
  console.log('before', before.map((r) => `${r.n}:${r.status}${r.code ? `/${r.code}` : ''}`).join(' '));
  console.log('after', after.map((r) => `${r.n}:${r.status}${r.code ? `/${r.code}` : ''}`).join(' '));
  // none received from 20:00:00 counts
  for (const r of after) expect(r.status, `#${r.n} sent after 20:00`).toBe(409);
  for (const r of after) expect(r.code).toBe('LUCKY_DRAW_CLOSED');
  // before 20:00: accepted until the 10-ticket limit, the rest refused for the limit — never as closed
  for (const r of before) expect(r.code ?? 'OK', `#${r.n} before 20:00`).not.toBe('LUCKY_DRAW_CLOSED');
  const ok = res.filter((r) => r.status === 201).map((r) => r.n);
  await sweep(page);
  const s = await state(page);
  expect(s.latest.day).toBe(day);
  // every accepted purchase is in that draw, nothing else
  expect([...s.latest.numbers].sort((a: number, b: number) => a - b)).toEqual(ok.sort((a, b) => a - b));
});
