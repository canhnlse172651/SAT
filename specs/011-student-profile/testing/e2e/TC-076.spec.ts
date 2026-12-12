// NFR-9 under 4× CPU throttle and a 10 Mbps network: S10's 3D area, dialog opening, picks, frame rate.
import { type Page, expect, test } from '@playwright/test';
import { PHONE, S10, closeExtra, closeOpened, evidence, newHv, own, wardrobe } from './helpers';
import { ALL34, area, body, closeBtn, drawn, openBtn, preview, previewImg, saveFigure, tiles } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const p95 = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.max(0, Math.ceil(xs.length * 0.95) - 1)]!;
const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]!;

/** Time (performance.now) at which S10's content other than the 3D figure is shown: the HV's name heading and the buttons. */
const READY_PROBE = () => {
  const w = window as unknown as { __s10Ready?: number };
  const tick = () => {
    if (w.__s10Ready) return;
    const s10 = document.querySelector('[data-screen="S10"]');
    const btn = [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Nhân vật của tôi');
    if (s10 && btn && s10.querySelector('h1, h2')) w.__s10Ready = performance.now();
    else requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

async function throttle(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: (10 * 1024 * 1024) / 8, uploadThroughput: (5 * 1024 * 1024) / 8 });
}

test('[011:NFR-9] [011:NFR-10] TC-076 performance of the figure area and the dialog on a throttled phone', async ({ browser }) => {
  test.setTimeout(600_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await saveFigure(page, body('female'));
  await own(page, ALL34);
  await page.addInitScript(READY_PROBE);
  await throttle(page);
  // 1. S10 opened 10 times: fg:area-drawn after the rest of S10 is shown
  const area3d: number[] = [];
  const before3d: boolean[] = [];
  for (let i = 0; i < 10; i++) {
    await page.goto(S10);
    await drawn(area(page), 60_000);
    const r = await page.evaluate(() => ({
      pf: performance.getEntriesByName('pf:ready')[0]?.startTime ?? null,
      ready: (window as unknown as { __s10Ready?: number }).__s10Ready ?? null,
      drawn: performance.getEntriesByName('fg:area-drawn')[0]?.startTime ?? null,
    }));
    if (i === 0) console.log('[TC-076] marks', JSON.stringify(r));
    const from = r.pf ?? r.ready!;
    area3d.push(r.drawn! - from);
    before3d.push(r.ready! <= r.drawn!);
  }
  console.log('[TC-076] S10 3D after the page (ms)', area3d.map(Math.round), 'p95', Math.round(p95(area3d)));
  expect(p95(area3d), 'p95 fg:area-drawn ≤ 3 s after the rest of S10').toBeLessThanOrEqual(3000);
  expect(before3d.every(Boolean), 'the rest of S10 does not wait for the 3D').toBe(true);
  await evidence(page, 'TC-076', 1);
  // 2. the dialog 20 times: fg:modal-open → fg:modal-ready, with the preview and 28 tiles
  const modal: number[] = [];
  for (let i = 0; i < 20; i++) {
    await page.evaluate(() => performance.clearMarks());
    await openBtn(page).click();
    await expect(wardrobe(page)).toBeVisible();
    await expect.poll(() => page.evaluate(() => performance.getEntriesByName('fg:modal-ready').length), { timeout: 20_000 }).toBeGreaterThan(0);
    await expect(tiles(page)).toHaveCount(28);
    await drawn(preview(page));
    modal.push(await page.evaluate(() => performance.getEntriesByName('fg:modal-ready')[0]!.startTime - performance.getEntriesByName('fg:modal-open')[0]!.startTime));
    if (i < 19) {
      await closeBtn(page).click();
      await expect(wardrobe(page)).toHaveCount(0);
    }
  }
  console.log('[TC-076] dialog open → ready (ms)', modal.map(Math.round), 'p95', Math.round(p95(modal)));
  expect(p95(modal), 'p95 dialog ready ≤ 1 s').toBeLessThanOrEqual(1000);
  // 3. picks: fg:pick → fg:applied
  const picks: number[] = [];
  const names = ['Màu tóc: Nâu', 'Màu tóc: Đỏ', 'Màu da: Bánh mật', 'Tóc búi', 'Tóc bob', 'Màu tóc: Đen', 'Màu da: Sáng', 'Tóc dài'];
  for (let i = 0; i < 20; i++) {
    const n = names[i % names.length]!;
    await page.evaluate(() => performance.clearMarks());
    await wardrobe(page).getByRole('radio', { name: n, exact: true }).click();
    await expect.poll(() => page.evaluate(() => performance.getEntriesByName('fg:applied').length), { timeout: 5000 }).toBeGreaterThan(0);
    picks.push(await page.evaluate(() => performance.getEntriesByName('fg:applied')[0]!.startTime - performance.getEntriesByName('fg:pick')[0]!.startTime));
  }
  console.log('[TC-076] pick → applied (ms)', picks.map(Math.round), 'p95', Math.round(p95(picks)));
  expect(p95(picks), 'p95 pick reflected ≤ 200 ms').toBeLessThanOrEqual(200);
  // 4. data-fps idle and while turning
  await page.waitForTimeout(5000);
  const idle = Number(await preview(page).getAttribute('data-fps'));
  const box = (await previewImg(page).boundingBox())!;
  const fpsTurning: number[] = [];
  for (let k = 0; k < 5; k++) {
    await page.mouse.move(box.x + box.width * 0.2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.8, box.y + box.height / 2, { steps: 30 });
    await page.mouse.up();
    fpsTurning.push(Number(await preview(page).getAttribute('data-fps')));
  }
  console.log('[TC-076] data-fps idle', idle, 'turning', fpsTurning);
  expect(idle, 'idle median fps ≥ 30').toBeGreaterThanOrEqual(30);
  expect(median(fpsTurning), 'turning median fps ≥ 30').toBeGreaterThanOrEqual(30);
  await evidence(page, 'TC-076', 4);
});
