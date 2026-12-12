import { expect, test } from '@playwright/test';
import { PHONE, S28, closeOpened, evidence, label, openMap, seedHv } from './helpers';

test.afterEach(closeOpened);

test('[021:NFR-1] TC-075 S28 on 4G at 360 – 390 px: full ≤ 2 s, ≤ 300 KB beyond S26, starts ≤ 1 s after choosing the list item', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page, ctx } = await seedHv(browser, 2, { viewport: PHONE });
  // first visit closes the rules box (precondition), then a cold cache
  await page.goto(S28);
  const ok = page.getByRole('button', { name: 'Tôi đã hiểu' });
  await ok.waitFor({ timeout: 5000 }).then(() => ok.click()).catch(() => undefined);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: (10 * 1024 * 1024) / 8, uploadThroughput: (5 * 1024 * 1024) / 8 });
  const full = async () => {
    await expect(page.locator('.lucky-grid [data-n="100"] .lucky-num__py')).toBeVisible({ timeout: 20_000 });
    await expect(page.getByRole('heading', { name: 'Vé của tôi' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Kết quả mới nhất' })).toBeVisible();
    await expect(page.getByText(/^Số dư: /)).toBeVisible();
  };
  // 1. S28 opened directly (whole app on 4G, no cache)
  const times: number[] = [];
  for (let k = 0; k < 3; k++) {
    await page.goto('about:blank');
    const t0 = Date.now();
    await page.goto(S28);
    await full();
    times.push(Date.now() - t0);
  }
  console.log('S28 cold on 4G (ms)', times);
  await evidence(page, 'TC-075', 1);
  // 2. + 3. from S26 (loaded, cache on): bytes and time after choosing the list item
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: false });
  await openMap(page);
  let bytes = 0;
  const urls: string[] = [];
  const onDone = (e: { encodedDataLength: number; requestId: string }) => { bytes += e.encodedDataLength; };
  const onResp = (e: { response: { url: string } }) => urls.push(e.response.url.replace(/^https?:\/\/[^/]+/, ''));
  cdp.on('Network.loadingFinished', onDone);
  cdp.on('Network.responseReceived', onResp);
  await label(page, 'lucky').focus();
  const t1 = Date.now();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-screen="S28"]')).toBeAttached({ timeout: 10_000 });
  const start = Date.now() - t1;
  await full();
  const all = Date.now() - t1;
  await page.waitForTimeout(1500);
  cdp.off('Network.loadingFinished', onDone);
  cdp.off('Network.responseReceived', onResp);
  console.log('from S26: starts', start, 'ms, full', all, 'ms, extra', Math.round(bytes / 1024), 'KB', urls.join(' '));
  expect(Math.max(...times), 'S28 full on 4G').toBeLessThanOrEqual(2000);
  expect(bytes, 'extra bytes after S26').toBeLessThanOrEqual(300 * 1024);
  expect(start, 'S28 starts showing').toBeLessThanOrEqual(1000);
});
