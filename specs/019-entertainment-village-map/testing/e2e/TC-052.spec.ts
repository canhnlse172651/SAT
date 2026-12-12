/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import {
  PHONE, RUNNER, blockChunk, closeExtra, closeOpened, error3d, evidence, expectError3d, label, loseContext, navigations, newHv, openMap, voc30,
} from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

/** Nothing of the lobby on the error screen (no 2D figure, panel, "Vào chơi", "Thử lại"). */
async function noLobby(page: import('@playwright/test').Page) {
  await expect(page.locator('.lobby.lobby--error')).toHaveCount(1);
  await expect(page.locator('.chibi-stage, .lobby-figure2d')).toHaveCount(0);
  await expect(page.getByLabel('Cấp HSK')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Vào chơi' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Thử lại' })).toHaveCount(0);
}

test('[019:AC-11.8] TC-052 the lobby figure chunk fails (retries, one reload) or its 3D context is lost: the whole S27 is the 3D error screen', async ({ browser }) => {
  test.setTimeout(300_000);
  for (const [n, id] of [[1, 'runner'], [2, 'quiz']] as const) {
    // a new tab for each try; every load of the figure chunk aborted, also after the page reloads itself
    const { ctx, page } = await newHv(browser, { viewport: PHONE });
    await voc30(page);
    await openMap(page);
    const loads = await blockChunk(page, 'preview-scene', Infinity);
    const navs = navigations(page);
    const nav0 = navs.length;
    await label(page, id).focus();
    await page.keyboard.press('Enter');
    await expectError3d(page, 30_000);
    await page.waitForTimeout(4000); // would a second reload follow?
    const gaps = loads.map((l, i) => (i ? l.t - loads[i - 1]!.t : 0));
    console.log(`[TC-052] ${id}: chunk loads ${loads.length} at ${JSON.stringify(loads.map((l) => l.t))} gaps ${JSON.stringify(gaps)}; frame navigations ${navs.length - nav0}`);
    // 3 loads, reload, 3 loads
    expect(loads.length, 'chunk requested 3 + 3 times').toBe(6);
    expect(navs.length - nav0, 'exactly one page reload').toBe(1);
    for (const k of [1, 4]) expect(gaps[k]!, `retry ${k} ≈ 0,5 s`).toBeGreaterThanOrEqual(400);
    for (const k of [1, 4]) expect(gaps[k]!, `retry ${k} ≈ 0,5 s`).toBeLessThanOrEqual(1200);
    for (const k of [2, 5]) expect(gaps[k]!, `retry ${k} ≈ 1,5 s`).toBeGreaterThanOrEqual(1400);
    for (const k of [2, 5]) expect(gaps[k]!, `retry ${k} ≈ 1,5 s`).toBeLessThanOrEqual(2400);
    await noLobby(page);
    await evidence(page, 'TC-052', n);
    await ctx.close();
  }
  // 3. the normal lobby; the figure's 3D context is lost and never restored
  const { page } = await newHv(browser, { viewport: PHONE });
  await voc30(page);
  await page.goto(RUNNER);
  const cv = page.locator('.chibi-stage canvas');
  await expect(cv).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(1500);
  await loseContext(page, '.chibi-stage canvas');
  const t0 = Date.now();
  const samples: { t: number; err: boolean; lobby: boolean }[] = [];
  while (Date.now() - t0 < 5500) {
    samples.push({
      t: Date.now() - t0,
      err: (await error3d(page).count()) > 0,
      lobby: (await page.getByRole('button', { name: 'Vào chơi' }).count()) > 0,
    });
    await page.waitForTimeout(250);
  }
  const firstErr = samples.find((s) => s.err)?.t ?? null;
  console.log(`[TC-052] context lost: error screen at ${firstErr} ms`);
  expect(samples.filter((s) => s.t < 2900).every((s) => !s.err && s.lobby), 'lobby, no error in the first 3 s').toBe(true);
  expect(firstErr).not.toBeNull();
  expect(firstErr!).toBeGreaterThanOrEqual(2900);
  expect(firstErr!).toBeLessThanOrEqual(4000);
  await expectError3d(page);
  await noLobby(page);
  await evidence(page, 'TC-052', 3);
});
