import { expect, test } from '@playwright/test';
import { chromium } from '@playwright/test';
import { api, closeOpened, evidence, newHv, ORIGIN, S25, setWallet, stepChip } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 300_000 });

// The two profiles of the perf harness (tests/perf/lib.mjs PROFILES.mid / .low), at 360 px as the test case says.
const PROFILES = {
  mid: { dpr: 3, cpu: 4, net: { offline: false, latency: 60, downloadThroughput: 9e6 / 8, uploadThroughput: 1.5e6 / 8 }, budget3d: 2000 },
  low: { dpr: 2, cpu: 6, net: { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 0.75e6 / 8 }, budget3d: 3500 },
} as const;

test('[018:NFR-1] TC-098 Tải S25 (hồ sơ tầm trung / yếu, 360 px, bộ nhớ đệm trống): "Thể lệ" ≤ 2 s không chờ 3D; 3D ≤ 2 s / ≤ 3,5 s; tải thêm ≤ 1,5 MB', async () => {
  const hv = await newHv({ balance: 100 });
  const cookies = await hv.ctx.cookies();
  const results: Record<string, unknown>[] = [];
  const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    for (const [name, p] of Object.entries(PROFILES)) {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: p.dpr, isMobile: true, hasTouch: true, baseURL: ORIGIN });
      await ctx.addCookies(cookies);
      const page = await ctx.newPage();
      await setWallet(page, 100);
      const cdp = await ctx.newCDPSession(page);
      await cdp.send('Network.enable');
      await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
      await cdp.send('Network.emulateNetworkConditions', p.net);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: p.cpu });
      let bytes = 0;
      cdp.on('Network.loadingFinished', (e: { encodedDataLength: number }) => {
        bytes += e.encodedDataLength;
      });
      const t0 = Date.now();
      await page.goto(S25, { waitUntil: 'commit' });
      await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 60_000 });
      await expect(page.getByRole('button', { name: 'Tiếp', exact: true })).toBeVisible();
      const rulesMs = Date.now() - t0;
      const sceneAtRules = JSON.parse((await page.locator('[data-quiz-state]').getAttribute('data-quiz-state')) ?? '{}').scene;
      await expect
        .poll(async () => JSON.parse((await page.locator('[data-quiz-state]').getAttribute('data-quiz-state')) ?? '{}').scene, { timeout: 60_000, intervals: [50] })
        .toBe('3d');
      const sceneMs = Date.now() - t0;
      await page.waitForTimeout(500);
      const kb = Math.round(bytes / 1024);
      results.push({ profile: name, rulesMs, sceneAtRules, sceneMs, kb });
      await evidence(page, 'TC-098', name);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  console.log('TC-098', JSON.stringify(results));
  void api;
  for (const r of results) {
    const p = PROFILES[r['profile'] as keyof typeof PROFILES];
    // NFR-1: the 2 s budget of "Thể lệ" is for 4G ≥ 10 Mbps (the mid profile); on the low profile it is only logged
    if (r['profile'] === 'mid') expect.soft(r['rulesMs'] as number, 'mid: "Thể lệ" ≤ 2 s').toBeLessThanOrEqual(2000);
    expect.soft(r['sceneMs'] as number, `${r['profile']}: 3D ≤ ${p.budget3d} ms`).toBeLessThanOrEqual(p.budget3d);
    expect(r['kb'] as number, `${r['profile']}: ≤ 1,5 MB`).toBeLessThanOrEqual(1536);
  }
});
