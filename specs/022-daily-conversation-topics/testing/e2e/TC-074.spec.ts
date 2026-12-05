import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, evidence, seedHv } from './helpers';

test.afterEach(closeOpened);

test('[022:NFR-1] TC-074 4G, 390 px: old S29 / S30 links never load or show S29 / S30, S31 opens', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page, ctx } = await seedHv(browser, 2, { viewport: PHONE });
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (9 * 1024 * 1024) / 8, uploadThroughput: (1.5 * 1024 * 1024) / 8 });
  for (const p of ['/giai-tri/giao-tiep/khach-san', '/giai-tri/giao-tiep/khach-san/1']) {
    const files: string[] = [];
    page.on('response', (r) => files.push(r.url()));
    let sawOld = false;
    const watch = setInterval(() => {
      void page.locator('[data-screen="S29"], [data-screen="S30"]').count().then((n) => { if (n) sawOld = true; }).catch(() => undefined);
    }, 50);
    const t0 = Date.now();
    await page.goto(p);
    await expect(page.locator('[data-screen="S31"]')).toBeVisible({ timeout: 60_000 });
    const ms = Date.now() - t0;
    clearInterval(watch);
    page.removeAllListeners('response');
    console.log('[TC-074]', p, ms, 'ms', files.filter((f) => f.includes('/assets/')).map((f) => f.split('/').pop()).join(' '));
    expect(sawOld, `${p}: S29 / S30 never shown`).toBe(false);
    const old = files.filter((f) => /TopicPage|ScenePage/.test(f)).map((f) => f.split('/').pop());
    console.log('[TC-074] S29 / S30 files', p, old);
    expect.soft(old, `${p}: S29 / S30 code not loaded`).toEqual([]);
  }
  await evidence(page, 'TC-074', 1);
});
