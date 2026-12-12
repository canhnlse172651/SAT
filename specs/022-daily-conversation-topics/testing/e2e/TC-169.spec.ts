/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, mapBox, openMap, seedHv, toPlaza, village, waitStill, zoomTo } from './helpers';

test.afterEach(closeOpened);

test('[022:NFR-16] TC-169 1280×800: 20 menu icons ≤ 2 s after the map is ready; a walk starts ≤ 150 ms after the choice; fps median ≥ 30', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  // 1. icons
  await openMap(page);
  await expect.poll(async () => (await village(page).catch(() => ({}) as any)).player?.x, { timeout: 60_000, intervals: [50] }).not.toBeUndefined();
  const t0 = Date.now();
  await expect.poll(async () => (await village(page)).icons, { timeout: 15_000, intervals: [50] }).toBe(20);
  const tIcons = Date.now() - t0;
  const ok = page.getByRole('button', { name: 'Tôi đã hiểu' });
  if (await ok.isVisible().catch(() => false)) await ok.click();
  await toPlaza(page);
  // 2. "Chỉ đường" → "Giao tiếp" → "Sân bay" from the plaza: until `walking`
  await page.getByRole('button', { name: 'Chỉ đường', exact: true }).click();
  await page.getByRole('menu', { name: 'Chỉ đường' }).getByRole('menuitem', { name: 'Giao tiếp' }).click();
  const row = page.getByRole('menu', { name: 'Giao tiếp' }).getByRole('menuitem', { name: 'Sân bay' });
  await row.waitFor();
  const start = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        const el = document.querySelector<HTMLElement>('[role="menu"][aria-label="Giao tiếp"] [data-dest="airport"]')!;
        const t = performance.now();
        el.click();
        const tick = () => {
          const raw = document.querySelector('[data-village]')?.getAttribute('data-village') ?? '{}';
          const v = JSON.parse(raw);
          if (v.player?.walking) resolve(performance.now() - t);
          else if (performance.now() - t > 3000) resolve(-1);
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
  );
  await waitStill(page, 40_000);
  // 3. fps while zooming out, dragging, zooming in, walking out to "Sân bay" then "Ga tàu"
  const fps: number[] = [];
  const sample = async () => fps.push((await village(page)).fps);
  await zoomTo(page, 0);
  await sample();
  const box = await mapBox(page);
  for (let i = 0; i < 4; i++) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    for (let k = 0; k < 10; k++) {
      await page.mouse.move(box.x + box.width / 2 + k * 15, box.y + box.height / 2 - k * 8);
      await sample();
    }
    await page.mouse.up();
  }
  await zoomTo(page, 0.6);
  await sample();
  await page.getByRole('button', { name: 'Chỉ đường', exact: true }).click();
  await page.getByRole('menu', { name: 'Chỉ đường' }).getByRole('menuitem', { name: 'Giao tiếp' }).click();
  await page.getByRole('menu', { name: 'Giao tiếp' }).getByRole('menuitem', { name: 'Ga tàu' }).click();
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(250);
    await sample();
  }
  const sorted = fps.filter((f) => f > 0).sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)] ?? 0;
  console.log('[TC-169] icons', tIcons, 'ms; walk starts', Math.round(start), 'ms; fps median', median, 'min', sorted[0], 'n', sorted.length);
  await evidence(page, 'TC-169', 1);
  expect(tIcons, '20 icons ≤ 2 s').toBeLessThanOrEqual(2000);
  expect(start, 'walk starts').toBeGreaterThanOrEqual(0);
  expect(start, '≤ 150 ms').toBeLessThanOrEqual(150);
  expect(median, 'fps median ≥ 30').toBeGreaterThanOrEqual(30);
});
