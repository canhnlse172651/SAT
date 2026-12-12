/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { PHONE, QUIZ, blockChunk, clientEvents, closeExtra, closeOpened, error3d, evidence, navigations, newHv, quietMap, village, voc30 } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-11.11] TC-111 a 3D chunk that fails once or twice is retried after ≈ 0,5 s and ≈ 1,5 s; the screen then shows normally', async ({ browser }) => {
  test.setTimeout(240_000);
  const steps: [number, string, number][] = [[1, 'city-scene', 1], [2, 'city-scene', 2], [3, 'preview-scene', 2]];
  for (const [n, chunk, fail] of steps) {
    const { ctx, page } = await newHv(browser, { viewport: PHONE });
    await voc30(page);
    await quietMap(page);
    const tb = Date.now();
    const loads = await blockChunk(page, chunk, fail);
    const events = clientEvents(page);
    const navs = navigations(page);
    const shown: string[] = [];
    // per-frame log in the page (a 100 ms poll from the test can straddle a frame): map element V, loading screen O, scene
    await page.addInitScript(() => {
      const w = window as any;
      w.__f = [];
      const loop = () => {
        const v = document.querySelector('[data-village]');
        let scene = '';
        try { scene = JSON.parse(v?.getAttribute('data-village') ?? '{}').scene ?? ''; } catch { /* mid-write */ }
        const o = !!document.querySelector('.village-loading[data-loading="page"]');
        const k = `${v ? 'V' : '-'}${o ? 'O' : '-'}${scene}`;
        if (w.__f.at(-1)?.k !== k) w.__f.push({ t: Math.round(performance.now()), k });
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    });
    if (chunk === 'city-scene') {
      await page.goto('/giai-tri');
      // the loading screen stays while retrying
      const t0 = Date.now();
      while (Date.now() - t0 < 30_000) {
        const loading = (await page.locator('.village-loading[data-loading="page"]').count()) > 0;
        const scene = (await village(page).catch(() => ({}))).scene ?? 'none';
        shown.push(`${Date.now() - tb}:${loading ? 'L' : '-'}:${scene}`);
        if (scene === '3d') break;
        await page.waitForTimeout(100);
      }
      expect((await village(page)).scene).toBe('3d');
    } else {
      await page.goto(QUIZ);
      const t0 = Date.now();
      while (Date.now() - t0 < 30_000) {
        const lobby = (await page.getByRole('button', { name: 'Vào chơi' }).count()) > 0;
        const cv = (await page.locator('.chibi-stage canvas').count()) > 0;
        shown.push(`${Date.now() - tb}:${lobby ? 'lobby' : '-'}:${cv ? 'canvas' : '-'}`);
        if (cv) break;
        await page.waitForTimeout(100);
      }
      await expect(page.locator('.chibi-stage canvas')).toBeVisible();
    }
    await page.waitForTimeout(1500);
    const gaps = loads.map((l, i) => (i ? l.t - loads[i - 1]!.t : 0));
    console.log(`[TC-111] step ${n} ${chunk}: loads ${JSON.stringify(loads.map((l) => [l.t, l.blocked]))} gaps ${JSON.stringify(gaps)}; loads of the document ${navs.length}; events ${events.length}`);
    console.log(`[TC-111] step ${n} timeline ${shown.filter((_, i) => i % 3 === 0).join(' ')}`);
    expect(loads.length).toBe(fail + 1);
    expect(gaps[1]!, 'retry 1 ≈ 0,5 s').toBeGreaterThanOrEqual(400);
    expect(gaps[1]!, 'retry 1 ≈ 0,5 s').toBeLessThanOrEqual(1200);
    if (fail === 2) {
      expect(gaps[2]!, 'retry 2 ≈ 1,5 s').toBeGreaterThanOrEqual(1400);
      expect(gaps[2]!, 'retry 2 ≈ 1,5 s').toBeLessThanOrEqual(2400);
    }
    if (chunk === 'city-scene') {
      // until the map shows, the loading screen is there
      // while retrying = from the first (failed) load to the load that succeeds
      const f: { t: number; k: string }[] = await page.evaluate(() => (window as any).__f);
      console.log(`[TC-111] step ${n} frames ${f.map((x) => `${x.t}:${x.k}`).join(' ')}`);
      const firstMap = f.findIndex((x) => x.k.endsWith('3d'));
      const before = f.slice(0, firstMap < 0 ? f.length : firstMap).filter((x) => x.k.startsWith('V'));
      expect(before.length, 'S26 frames before the map').toBeGreaterThan(0);
      expect(before.every((x) => x.k.startsWith('VO')), 'the loading screen on every S26 frame until the map shows (incl. the retries)').toBe(true);
    } else {
      const t1 = loads[0]!.t;
      const t2 = loads.at(-1)!.t;
      const during = shown.filter((x) => { const t = Number(x.split(':')[0]); return t >= t1 && t <= t2; });
      console.log(`[TC-111] step ${n} samples while retrying ${during.length}`);
      expect(during.every((x) => x.includes(':lobby:')), 'the lobby while retrying').toBe(true);
    }
    expect(navs.length, 'no reload (one document load)').toBe(1);
    await expect(error3d(page)).toHaveCount(0);
    expect(events).toHaveLength(0);
    await evidence(page, 'TC-111', n);
    await ctx.close();
  }
});
