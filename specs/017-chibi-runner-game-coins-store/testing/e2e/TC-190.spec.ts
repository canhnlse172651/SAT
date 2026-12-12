import { expect, test } from '@playwright/test';
import { closeOpened, isolatedHv, LOBBY, S24, wallet } from './helpers';

test.afterAll(closeOpened);

const p95 = (a: number[]) => [...a].sort((x, y) => x - y)[Math.ceil(a.length * 0.95) - 1]!;
const med = (a: number[]) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)]!;

test('[017:NFR-12] TC-190 S24: tải thêm ≤ 1,5 MB, đổi lựa chọn p95 ≤ 500 ms, mặc thử p95 ≤ 300 ms, fps trung vị ≥ 30', async ({ browser }) => {
  test.setTimeout(400_000);
  const h = await isolatedHv(browser, { viewport: { width: 360, height: 780 } });
  await wallet(h.page, { balance: 1250 });
  const page = h.page;
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: 10e6 / 8, uploadThroughput: 10e6 / 8 });
  let bytes = 0;
  let armed = false;
  cdp.on('Network.loadingFinished', (e) => {
    if (armed) bytes += e.encodedDataLength;
  });
  // sảnh trò chạy đã mở, nhân vật 3D đã tải
  await page.goto(LOBBY);
  await expect(page.locator('.lobby .chibi-stage__canvas canvas')).toBeAttached({ timeout: 30_000 });
  await page.waitForLoadState('networkidle');
  // 1. mở S24 lần đầu (trong ứng dụng)
  armed = true;
  await page.evaluate((p) => {
    window.history.pushState({}, '', p);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }, S24);
  const booth = page.locator('[data-booth]');
  await expect(booth).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
  await page.waitForLoadState('networkidle');
  armed = false;
  // 2. đổi lựa chọn, 3. mặc thử (20 lần mỗi loại)
  const change: number[] = [];
  const tryon: number[] = [];
  const groups = ['Áo', 'Quần / Váy', 'Phụ kiện', 'Giày dép', 'Nón'];
  for (let k = 0; k < 20; k++) {
    const before = await booth.getAttribute('data-shelf');
    const t0 = await page.evaluate(() => performance.now());
    await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: groups[k % groups.length]! }).click();
    const t1 = await page.evaluate(
      (b) =>
        new Promise<number>((res) => {
          const el = document.querySelector('[data-booth]')!;
          const t = performance.now();
          const tick = () => (el.getAttribute('data-shelf') !== b || performance.now() - t > 3000 ? requestAnimationFrame(() => requestAnimationFrame(() => res(performance.now()))) : requestAnimationFrame(tick));
          tick();
        }),
      before,
    );
    change.push(t1 - t0);
    const items = page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button');
    const tb = await booth.getAttribute('data-tryon');
    const u0 = await page.evaluate(() => performance.now());
    await items.nth(k % Math.max(1, (await items.count()) - 1)).click();
    const u1 = await page.evaluate(
      (b) =>
        new Promise<number>((res) => {
          const el = document.querySelector('[data-booth]')!;
          const t = performance.now();
          const tick = () => (el.getAttribute('data-tryon') !== b || performance.now() - t > 3000 ? requestAnimationFrame(() => res(performance.now())) : requestAnimationFrame(tick));
          tick();
        }),
      tb,
    );
    tryon.push(u1 - u0);
  }
  // 4. để mở 60 giây, đọc data-fps
  const fps: number[] = [];
  for (let s = 0; s < 60; s++) {
    await page.waitForTimeout(1000);
    const f = Number(await booth.getAttribute('data-fps'));
    if (!Number.isNaN(f) && f > 0) fps.push(f);
  }
  const r = { mb: +(bytes / 1048576).toFixed(2), changeP95: Math.round(p95(change)), tryonP95: Math.round(p95(tryon)), fpsMedian: fps.length ? med(fps) : null };
  console.log(JSON.stringify(r), JSON.stringify({ change: change.map(Math.round), tryon: tryon.map(Math.round), fps }));
  expect(r.mb).toBeLessThanOrEqual(1.5);
  expect(r.changeP95).toBeLessThanOrEqual(500);
  expect(r.tryonP95).toBeLessThanOrEqual(300);
  expect(r.fpsMedian ?? 0).toBeGreaterThanOrEqual(30);
});
