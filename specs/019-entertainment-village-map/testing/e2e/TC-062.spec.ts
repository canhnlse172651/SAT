/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Page, expect, test } from '@playwright/test';
import {
  MAP_CANVAS, PHONE, RUNNER, blockChunk, bringIntoView, clickAt, clientEvents, closeExtra, closeOpened, evidence, guideButton, label, loseContext,
  navigations, newHv, openMap, paintedColours, quietMap, restoreContext, setBalance, village, voc30,
} from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const RUNS = 5;

/** One page state read, bounded to 5 s (a hung page answers null). */
async function read(page: Page) {
  return Promise.race([
    page.evaluate(() => ({
      err: !!document.querySelector('[data-scene3d="error"]'),
      load: !!document.querySelector('.village-loading'),
      card: !!document.querySelector('.village-card, .lobby-figure2d'),
      // the document booting (index.html has only an empty #root until the app mounts: a first load or the one reload of
      // AC-11.11) is not a blank frame of the screen; a blank frame = the app mounted but nothing visible
      boot: !document.getElementById('root')?.firstElementChild,
      blank: !!document.getElementById('root')?.firstElementChild && document.body.innerText.trim().length === 0,
      tech: /TypeError|ReferenceError|undefined is not|stack/i.test(document.body?.innerText ?? ''),
      balance: document.querySelector('.village-bar__balance')?.textContent ?? null,
    })).catch((e: Error) => (/context was destroyed|navigation/i.test(e.message) ? { nav: true } as any : Promise.reject(e))),
    new Promise<null>((r) => setTimeout(() => r(null), 5000)),
  ]);
}

/** The map on S26 (chibi walking to "Sân bay", "Chỉ đường" open). */
async function mapWalking(page: Page) {
  await openMap(page);
  await bringIntoView(page, 'airport');
  await clickAt(page, label(page, 'airport'));
  await expect.poll(async () => (await village(page)).pending, { timeout: 5000 }).toBe('airport');
  await clickAt(page, guideButton(page));
  await expect(page.locator('#village-guide-menu')).toBeVisible();
}

test('[019:NFR-8] TC-062 context restore ≤ 2 s; failed recovery → the error screen ≤ 1 s, one report; retries recover (× 5)', async ({ browser }) => {
  test.setTimeout(1_500_000);
  const out: Record<string, number[]> = { s1: [], s2: [], s4: [], s5: [] };
  const issues: string[] = [];
  const check = (st: any, step: string) => {
    if (st?.nav || st?.boot) return; // the document is being replaced / booting (first load, the one reload of AC-11.11)
    if (st === null) issues.push(`${step}: page did not answer`);
    else {
      if (st.card) issues.push(`${step}: 2D`);
      if (st.blank) issues.push(`${step}: blank page`);
      if (st.tech) issues.push(`${step}: technical error text`);
      if (st.balance !== null && st.balance !== '500 xu') issues.push(`${step}: balance ${st.balance}`);
    }
  };
  // steps 1 – 2: same tab, the map context lost (restored after 1,5 s / never)
  for (let k = 0; k < RUNS; k++) {
    const { ctx, page } = await newHv(browser, { viewport: PHONE });
    await setBalance(page, 500);
    await mapWalking(page);
    const vp = page.viewportSize()!;
    const events = clientEvents(page);
    // 1. lose, restore after 1,5 s, time until the scene is drawn again
    await loseContext(page, MAP_CANVAS);
    await page.waitForTimeout(1500);
    await restoreContext(page);
    const t0 = Date.now();
    let drawn = -1;
    while (Date.now() - t0 < 5000) {
      const st = await read(page);
      check(st, 's1');
      if (st?.err || st?.load) issues.push(`s1: ${st.err ? 'error screen' : 'loading screen'}`);
      if ((await paintedColours(page, vp.width / 2, vp.height / 2)) > 12) {
        drawn = Date.now() - t0;
        break;
      }
      await page.waitForTimeout(100);
    }
    out.s1!.push(drawn);
    const v = await village(page);
    if (v.pending !== 'airport') issues.push(`s1: pending ${v.pending}`);
    if (!(await page.locator('#village-guide-menu').isVisible())) issues.push('s1: menu closed');
    // 2. lose again, never restored: time until the error screen
    await loseContext(page, MAP_CANVAS);
    const t1 = Date.now();
    let errAt = -1;
    while (Date.now() - t1 < 6000) {
      const st = await read(page);
      check(st, 's2');
      if (st?.err) {
        errAt = Date.now() - t1;
        break;
      }
      await page.waitForTimeout(200);
    }
    out.s2!.push(errAt);
    await page.waitForTimeout(1500);
    if (events.length !== 1) issues.push(`s2 run ${k}: ${events.length} client events`);
    if (k === 0) await evidence(page, 'TC-062', 's2');
    await ctx.close();
  }
  // steps 3 – 5, a new tab each time
  for (let k = 0; k < RUNS; k++) {
    // 3. city-scene fails once, then loads
    {
      const { ctx, page } = await newHv(browser, { viewport: PHONE });
      await setBalance(page, 500);
      await quietMap(page);
      await blockChunk(page, 'city-scene', 1);
      await page.goto('/giai-tri');
      const t0 = Date.now();
      while (Date.now() - t0 < 30_000) {
        const st = await read(page);
        check(st, 's3');
        if (st?.err) issues.push('s3: error screen');
        if ((await village(page).catch(() => ({}))).scene === '3d') break;
        await page.waitForTimeout(200);
      }
      if ((await village(page)).scene !== '3d') issues.push('s3: map not shown');
      await ctx.close();
    }
    // 4. city-scene always blocked: time from the last try to the error screen
    {
      const { ctx, page } = await newHv(browser, { viewport: PHONE });
      await setBalance(page, 500);
      await quietMap(page);
      const loads = await blockChunk(page, 'city-scene', Infinity);
      const events = clientEvents(page);
      navigations(page);
      const t0 = Date.now();
      await page.goto('/giai-tri');
      let errAt = -1;
      while (Date.now() - t0 < 40_000) {
        const st = await read(page);
        if (st?.err) {
          errAt = Date.now() - t0;
          break;
        }
        if (st) check(st, 's4');
        await page.waitForTimeout(200);
      }
      const lastTry = loads.at(-1)?.t ?? NaN;
      out.s4!.push(errAt - lastTry);
      await page.waitForTimeout(1500);
      if (events.length !== 1) issues.push(`s4 run ${k}: ${events.length} client events (loads ${loads.length})`);
      if (k === 0) await evidence(page, 'TC-062', 's4');
      await ctx.close();
    }
    // 5. the runner lobby, preview-scene always blocked
    {
      const { ctx, page } = await newHv(browser, { viewport: PHONE });
      await voc30(page);
      const loads = await blockChunk(page, 'preview-scene', Infinity);
      const events = clientEvents(page);
      const t0 = Date.now();
      await page.goto(RUNNER);
      let errAt = -1;
      while (Date.now() - t0 < 40_000) {
        const st = await read(page);
        if (st?.err) {
          errAt = Date.now() - t0;
          break;
        }
        if (st) check(st, 's5');
        await page.waitForTimeout(200);
      }
      const lastTry = loads.at(-1)?.t ?? NaN;
      out.s5!.push(errAt - lastTry);
      await page.waitForTimeout(1500);
      if (events.length !== 1) issues.push(`s5 run ${k}: ${events.length} client events (loads ${loads.length})`);
      if (k === 0) await evidence(page, 'TC-062', 's5');
      await ctx.close();
    }
  }
  console.log('[TC-062] timings (ms)', JSON.stringify(out));
  console.log('[TC-062] issues', JSON.stringify(issues));
  expect(out.s1!.every((t) => t >= 0 && t <= 2000), 'step 1: redrawn ≤ 2 s after the restore').toBe(true);
  expect(out.s2!.every((t) => t >= 2900 && t <= 4000), 'step 2: error screen 3 – 4 s after the loss').toBe(true);
  expect(out.s4!.every((t) => t >= 0 && t <= 1000), 'step 4: error screen ≤ 1 s after the last try').toBe(true);
  expect(out.s5!.every((t) => t >= 0 && t <= 1000), 'step 5: error screen ≤ 1 s after the last try').toBe(true);
  expect(issues).toEqual([]);
});
