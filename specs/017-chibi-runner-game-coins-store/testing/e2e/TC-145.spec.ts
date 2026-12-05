import { expect, test, type Page } from '@playwright/test';
import { closeOpened, isolatedHv, LOBBY, newPage, playButton } from './helpers';

test.afterAll(closeOpened);

const p95 = (a: number[]) => [...a].sort((x, y) => x - y)[Math.ceil(a.length * 0.95) - 1]!;

/** Throttled like NFR-1; counts encoded bytes of the responses received from the moment it is armed. */
async function instrument(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: 10e6 / 8, uploadThroughput: 10e6 / 8 });
  const m = { armed: false, bytes: 0 };
  cdp.on('Network.loadingFinished', (e) => {
    if (m.armed) m.bytes += e.encodedDataLength;
  });
  return { m, cdp };
}
/** "Vào chơi" (3D) → countdown "3" visible, in ms; bytes downloaded after the click. */
async function playTo3(page: Page, m: { armed: boolean; bytes: number }) {
  await page.goto(LOBBY);
  await expect(playButton(page)).toBeEnabled({ timeout: 30_000 });
  await page.getByRole('radio', { name: '3D', exact: true }).check();
  await page.waitForLoadState('networkidle');
  m.bytes = 0;
  m.armed = true;
  const t0 = Date.now();
  await playButton(page).click();
  await expect(page.locator('.run-hud__countdown')).toHaveText('3', { timeout: 30_000 });
  const ms = Date.now() - t0;
  m.armed = false;
  return ms;
}

test('[017:NFR-2] TC-145 "Chơi" tới "3": lần đầu p95 ≤ 5 s, các lần sau ≤ 2 s; tải thêm lần đầu ≤ 3 MB', async ({ browser }) => {
  test.setTimeout(900_000);
  const h = await isolatedHv(browser);
  const cold: number[] = [];
  const bytes: number[] = [];
  for (let k = 0; k < 20; k++) {
    // a fresh context = empty cache (lần đầu)
    const { ctx, page } = await newPage(browser);
    await ctx.addCookies(await h.ctx.cookies());
    const { m } = await instrument(page);
    cold.push(await playTo3(page, m));
    bytes.push(m.bytes);
    await ctx.close();
  }
  const { m } = await instrument(h.page);
  await playTo3(h.page, m); // warm the cache
  const warm: number[] = [];
  for (let k = 0; k < 20; k++) warm.push(await playTo3(h.page, m));
  const r = { cold: p95(cold), warm: p95(warm), maxBytes: Math.max(...bytes) };
  console.log('p95', JSON.stringify(r), 'raw', JSON.stringify({ cold, warm, bytes }));
  expect(r.cold).toBeLessThanOrEqual(5000);
  expect(r.warm).toBeLessThanOrEqual(2000);
  expect(r.maxBytes).toBeLessThanOrEqual(3 * 1024 * 1024);
});
