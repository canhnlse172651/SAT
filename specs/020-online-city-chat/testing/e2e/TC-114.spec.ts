import { expect, test, type Page } from '@playwright/test';
import { call, city, closeOpened, dist, evidence, onlineButton, openCity, player, state } from './helpers';

test.afterEach(closeOpened);

const LOST = 'Mất kết nối. Đang kết nối lại…';
const visibility = (page: Page, hidden: boolean) =>
  page.evaluate((h) => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') });
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
    document.dispatchEvent(new Event('visibilitychange'));
  }, hidden);

test('[020:AC-9.9] TC-114 a hidden page stays in the city and makes no reconnect attempts while hidden; shown again (or resumed after freezing) it reconnects within 1 s', async ({ browser }) => {
  test.setTimeout(240_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(a!.page);
  await openCity(b!.page);
  const attempts: number[] = [];
  a!.page.on('request', (r) => {
    if (r.url().includes('/api/city/stream')) attempts.push(Date.now());
  });
  // 1. hidden 20 s, stream open: B reads every 2 s
  await visibility(a!.page, true);
  for (let k = 0; k < 10; k++) {
    await b!.page.waitForTimeout(2000);
    const s = await state(b!.page);
    expect((s.players ?? []).map((p: any) => p.id), `A on B at ${(k + 1) * 2} s`).toContain(a!.id);
    expect(s.online, `"Đang online" on B at ${(k + 1) * 2} s`).toBe(2);
  }
  await expect(onlineButton(b!.page)).toHaveText(/Đang online: 2/);
  // 2. shown again
  await visibility(a!.page, false);
  await a!.page.waitForTimeout(1000);
  await expect(a!.page.getByText(LOST)).toBeHidden();
  expect((await state(a!.page)).connection).toBe('online');
  // 3. hidden, A's stream dropped: no attempts for 10 s
  await visibility(a!.page, true);
  const t3 = Date.now();
  await call(a!.page, 'POST', '/api/dev/city/drop');
  await a!.page.waitForTimeout(10_000);
  expect(attempts.filter((t) => t >= t3), 'requests to /api/city/stream while hidden').toEqual([]);
  // 4. shown: reconnect within 1 s
  const t4 = Date.now();
  await visibility(a!.page, false);
  await expect.poll(() => attempts.filter((t) => t >= t4).length, { timeout: 5000, intervals: [25] }).toBeGreaterThan(0);
  const first4 = attempts.find((t) => t >= t4)! - t4;
  console.log('TC-114 step 4 first attempt after shown', first4, 'ms');
  expect(first4).toBeLessThanOrEqual(1000);
  await expect.poll(async () => (await state(a!.page)).connection, { timeout: 5000 }).toBe('online');
  await expect(a!.page.getByText(LOST)).toBeHidden();
  const own = (await state(a!.page)).own;
  await expect.poll(async () => { const p = await player(b!.page, a!.id); return p ? dist(p, own) : 99; }, { timeout: 5000 }).toBeLessThanOrEqual(0.83);
  await evidence(b!.page, 'TC-114', 1);
  // 5. stream dropped, page frozen 15 s, then active: reconnect within 1 s
  // freeze first, then cut the stream, so it is cut while the page is frozen (cutting it first lets the page reconnect
  // before the freeze takes effect)
  const cdp = await a!.ctx.newCDPSession(a!.page);
  await cdp.send('Page.setWebLifecycleState', { state: 'frozen' });
  const tf = Date.now();
  await call(a!.page, 'POST', '/api/dev/city/drop');
  await new Promise((r) => setTimeout(r, 15_000));
  console.log('TC-114 step 5 attempts while frozen (ms after the freeze)', JSON.stringify(attempts.filter((t) => t >= tf).map((t) => t - tf)));
  // precondition of step 5: the page really is frozen (a frozen page runs no timers, so it cannot try to reconnect). In this
  // headless Chromium the page still retried ~1 s after the drop and was back online before "active" → step 5 blocked.
  expect(attempts.filter((t) => t >= tf), 'precondition (Bị chặn): the page is frozen — no /api/city/stream request while frozen').toEqual([]);
  const t5 = Date.now();
  await cdp.send('Page.setWebLifecycleState', { state: 'active' });
  await expect.poll(() => attempts.filter((t) => t >= t5).length, { timeout: 5000, intervals: [25] }).toBeGreaterThan(0).catch(async (e) => {
    console.log('TC-114 step 5 no attempt after active; connection', (await state(a!.page)).connection, 'attempts since freeze', JSON.stringify(attempts.filter((t) => t >= tf).map((t) => t - tf)));
    throw e;
  });
  const first5 = attempts.find((t) => t >= t5)! - t5;
  console.log('TC-114 step 5 first attempt after active', first5, 'ms');
  expect(first5).toBeLessThanOrEqual(1000);
  await expect.poll(async () => (await state(a!.page)).connection, { timeout: 5000 }).toBe('online');
  await evidence(a!.page, 'TC-114', 2);
});
