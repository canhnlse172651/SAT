import { expect, test } from '@playwright/test';
import { closeOpened, gameState, isolatedHv, openLobby, play } from './helpers';

test.afterAll(closeOpened);

test('[017:NFR-3] TC-148 CPU chậm 4×: fps trung vị và độ trễ phím (báo cáo)', async ({ browser }) => {
  test.setTimeout(240_000);
  const h = await isolatedHv(browser);
  const page = h.page;
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await openLobby(page);
  await play(page, '3D');
  await expect(page.locator('[data-game-state]')).toBeAttached({ timeout: 60_000 });
  await expect.poll(async () => (await gameState(page))?.phase, { timeout: 20_000 }).toBe('running');
  const fps: number[] = [];
  const lag: number[] = [];
  const t0 = Date.now();
  while (Date.now() - t0 < 60_000) {
    const s = await gameState(page);
    if (!s || s.phase === 'ended') break;
    if (s.phase !== 'running') {
      await page.waitForTimeout(100);
      continue;
    }
    if (typeof s.fps?.median === 'number' && s.fps.median > 0) fps.push(s.fps.median);
    // a lane change: keydown → the published lane differs
    const target = s.lane === 1 ? 0 : s.lane + 1;
    const k0 = Date.now();
    await page.keyboard.press(target > s.lane ? 'ArrowRight' : 'ArrowLeft');
    for (;;) {
      const n = await gameState(page);
      if (!n || n.phase !== 'running' || n.lane === target || Date.now() - k0 > 1500) {
        if (n?.lane === target) lag.push(Date.now() - k0);
        break;
      }
      await page.waitForTimeout(10);
    }
    await page.waitForTimeout(600);
  }
  const med = (a: number[]) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
  const p95 = (a: number[]) => [...a].sort((x, y) => x - y)[Math.ceil(a.length * 0.95) - 1];
  console.log('CPU 4×', JSON.stringify({ seconds: Math.round((Date.now() - t0) / 1000), fpsMedian: med(fps), fpsSamples: fps.length, keyLagMedian: med(lag), keyLagP95: p95(lag), presses: lag.length }));
  expect(fps.length).toBeGreaterThan(0);
  expect(lag.length).toBeGreaterThan(0);
});
