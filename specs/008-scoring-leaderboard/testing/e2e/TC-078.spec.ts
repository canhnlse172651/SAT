import { expect, test } from '@playwright/test';
import { class100, closeOpened, evidence, hvPage, openS09 } from './helpers';

test.afterEach(closeOpened);

test('[008:AC-7.14] TC-078 under 20 fps for 3 s the stage stops, keeps a still frame and offers "Phát hoạt ảnh"', async ({ browser }) => {
  test.setTimeout(300_000);
  const d = await class100(browser);
  const { page: hv } = await hvPage(browser, d.students[0]!);

  // 1. S09 with the CPU throttled 20× (DevTools), wait (≥ 5 s).
  await openS09(hv);
  const scene = hv.locator('.rk-scene');
  await expect(scene).toHaveAttribute('data-figure-count', '100');
  await expect(hv.getByRole('button', { name: 'Dừng hoạt ảnh' })).toBeVisible();
  const cdp = await hv.context().newCDPSession(hv);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 20 });
  const t0 = Date.now();
  // Evidence: the frame interval of the stage while throttled (the stage runs under 20 fps).
  const gaps = await hv.evaluate(() => new Promise<number[]>((res) => { const ts: number[] = []; const s = performance.now(); const f = (t: number) => { ts.push(t); if (performance.now() - s < 4000) requestAnimationFrame(f); else res(ts.slice(1).map((x, i) => Math.round(x - ts[i]!))); }; requestAnimationFrame(f); }));
  test.info().annotations.push({ type: 'frames', description: `frame gaps (ms) while throttled: ${gaps.join(' ')}` });
  console.log('TC-078 frame gaps (ms):', gaps.join(' '));
  // The animation stops by itself: "Phát hoạt ảnh" shows, the still frame keeps every figure.
  await expect(hv.getByRole('button', { name: 'Phát hoạt ảnh' })).toBeVisible({ timeout: 60_000 });
  const stoppedAfter = Date.now() - t0;
  test.info().annotations.push({ type: 'timing', description: `stopped ${stoppedAfter} ms after throttling` });
  expect(stoppedAfter).toBeGreaterThanOrEqual(3000);
  if (stoppedAfter < 5000) await hv.waitForTimeout(5000 - stoppedAfter);
  await expect(scene.locator('canvas')).toHaveCount(1);
  await expect(scene).toHaveAttribute('data-figure-count', '100');
  await evidence(hv, 'TC-078', 1);
  // 2. "Phát hoạt ảnh": the animation runs again.
  await hv.getByRole('button', { name: 'Phát hoạt ảnh' }).click();
  await expect(hv.getByRole('button', { name: 'Dừng hoạt ảnh' })).toBeVisible();
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
});
