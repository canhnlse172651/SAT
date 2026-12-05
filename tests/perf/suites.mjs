/* global document, window */
// Whole-session suites: back navigation, leak cycles, robustness (context loss, chunk failure, freeze), SSE pressure,
// warm loads (second visit with the HTTP cache filled).
// Each returns { data, metrics } — metrics = { screen: { metric: number } } to compare with the budgets.
import {
  open,
  api,
  signInNewHv,
  quietMap,
  seedVocabulary,
  heap,
  village,
  waitVillage,
  villageReady,
  shot,
  sleep,
  resetWindow,
  collectWindow,
  loadSummary,
  waitMark,
} from './lib.mjs';
import { SCREENS } from './screens.mjs';

const openItem = async (page, id) => {
  const b = page
    .getByRole('list', { name: 'Công trình trên bản đồ' })
    .locator(`button[data-item="${id}"]`)
    .first();
  await b.focus();
  await page.keyboard.press('Enter');
};
async function freshMap(browser, profile, opts) {
  const o = await open(browser, profile, opts);
  await signInNewHv(browser, o.page);
  await quietMap(o.page);
  return o;
}

/** S26 → S31 → back (SPA back navigation), twice: time until S26 is usable again + long tasks on the way. */
export async function backSuite(browser, profile) {
  const { ctx, page } = await freshMap(browser, profile);
  const rows = [];
  await page.goto('/giai-tri');
  await waitVillage(page);
  await sleep(3000);
  for (let k = 0; k < 2; k++) {
    await openItem(page, 'conv1');
    await page.locator('[data-screen="S31"] canvas').first().waitFor({ timeout: 60000 });
    await sleep(3000);
    const lt0 = await page.evaluate(() => performance.now());
    const t0 = Date.now();
    await page.goBack();
    const ok = await waitVillage(page);
    const back = Date.now() - t0;
    await sleep(1500);
    const lt = await page.evaluate(
      (s) => window.__perf.longtasks.filter(([a]) => a >= s).map(([, d]) => Math.round(d)),
      lt0,
    );
    rows.push({ backToS26ReadyMs: ok === null ? null : back, longTasksMs: lt });
    await sleep(1500);
  }
  await ctx.close();
  const times = rows.map((r) => r.backToS26ReadyMs).filter((x) => x !== null);
  return { data: { rows }, metrics: { S26: times.length ? { backMs: Math.max(...times) } : {} } };
}

/** S26 → S31 → S32 → S27 and back, 3 cycles; heap after GC each time back on S26. */
export async function leakSuite(browser, profile) {
  const { ctx, page, cdp, errors } = await freshMap(browser, profile);
  await seedVocabulary(page);
  const gl = () =>
    page.evaluate(() => ({
      created: window.__perf.ctxCount,
      live: window.__perf.canvases.filter((c) => c.isConnected).length,
      lost: window.__perf.lost,
    }));
  await page.goto('/giai-tri');
  await waitVillage(page);
  await sleep(3000);
  const rows = [{ step: 'first', ...(await heap(cdp)), gl: await gl() }];
  const visit = async (id, ready, settle) => {
    await openItem(page, id);
    await ready().catch(() => {});
    await sleep(settle);
  };
  const back = async (settle) => {
    await page.goBack();
    await waitVillage(page);
    await sleep(settle);
  };
  for (let c = 1; c <= 3; c++) {
    await visit(
      'conv1',
      () => page.locator('[data-screen="S31"] canvas').first().waitFor({ timeout: 60000 }),
      2500,
    );
    await back(1500);
    await visit(
      'temple',
      () => page.locator('.temple-stage__host[data-you]').waitFor({ timeout: 60000 }),
      2500,
    );
    await back(1500);
    await visit(
      'runner',
      () => page.getByRole('button', { name: 'Vào chơi' }).waitFor({ timeout: 60000 }),
      2000,
    );
    await back(3000);
    rows.push({ step: `cycle ${c}`, ...(await heap(cdp)), gl: await gl() });
  }
  await ctx.close();
  const growth = +((rows[rows.length - 1]?.usedMB ?? 0) - (rows[0]?.usedMB ?? 0)).toFixed(1);
  return {
    data: {
      rows,
      errors: errors.filter((e) => !/HydrateFallback|Service Worker/.test(e)).slice(0, 10),
    },
    metrics: { S26: { heapGrowthMB: growth } },
  };
}

const sceneState = (page) =>
  page.evaluate(() => {
    const err = document.querySelector('[data-scene3d]');
    return {
      scene3d: err?.getAttribute('data-scene3d') ?? null,
      canvases: [...document.querySelectorAll('canvas')].filter((c) => c.isConnected && c.width > 0)
        .length,
      lost: window.__perf.lost,
      created: window.__perf.ctxCount,
    };
  });
const SCREENS_ROBUST = {
  S26: {
    url: '/giai-tri',
    ready: villageReady,
    chunks: ['**/assets/city-scene-*.js', '**/assets/figure-*.js'],
  },
  S31: {
    url: '/giai-tri/nha-hang',
    ready: async (p) => (await p.locator('[data-screen="S31"] canvas').count()) > 0,
    chunks: ['**/assets/story-scene-*.js', '**/assets/figure-*.js'],
  },
};
async function waitReady(page, sc, ms = 90000) {
  const t = Date.now();
  while (Date.now() - t < ms) {
    if (await sc.ready(page)) return Date.now() - t;
    await sleep(200);
  }
  return null;
}

/** WebGL context loss + restore, 3D chunk blocked, page frozen 10 s then resumed. contextRecovered = 1 when 3D is back after restore. */
export async function robustSuite(browser, profile, dir) {
  const data = {};
  const metrics = {};
  for (const [id, sc] of Object.entries(SCREENS_ROBUST)) {
    const R = (data[id] = {});
    {
      const { ctx, page } = await freshMap(browser, profile);
      await page.goto(sc.url);
      R.readyMs = await waitReady(page, sc);
      await sleep(2000);
      R.action = await page.evaluate(() => {
        const c = window.__perf.canvases
          .filter((x) => x.isConnected)
          .sort((a, b) => b.width * b.height - a.width * a.height)[0];
        const ext =
          c &&
          (c.getContext('webgl2') || c.getContext('webgl'))?.getExtension('WEBGL_lose_context');
        if (!ext) return 'no canvas / extension';
        window.__loseExt = ext;
        ext.loseContext();
        return 'lost';
      });
      // V26-99 P3-1: a context restored within 3 s must bring the scene back (the error screen is only for later)
      await sleep(1500);
      R.after3s = await sceneState(page);
      await page.evaluate(() => window.__loseExt?.restoreContext());
      await sleep(4000);
      R.afterRestore = await sceneState(page);
      const retry = page.getByRole('button', { name: /Thử lại|Tải lại/ }).first();
      if (await retry.isVisible().catch(() => false)) {
        await retry.click();
        await sleep(6000);
        R.afterRetry = await sceneState(page);
      }
      await shot(page, dir, `${profile}-${id}-ctxlost`);
      R.recoveredWithoutRetry = R.afterRestore.scene3d !== 'error' && R.afterRestore.canvases > 0;
      metrics[id] = { contextRecovered: R.recoveredWithoutRetry ? 1 : 0 };
      await ctx.close();
    }
    R.chunkFail = {};
    for (const pat of sc.chunks) {
      const { ctx, page } = await freshMap(browser, profile, { block: pat });
      await page.goto(sc.url);
      await sleep(12000);
      R.chunkFail[pat] = await sceneState(page);
      await ctx.close();
    }
    {
      const { ctx, page, cdp } = await freshMap(browser, profile);
      await page.goto(sc.url);
      await waitReady(page, sc);
      await sleep(2000);
      await cdp.send('Page.setWebLifecycleState', { state: 'frozen' });
      await sleep(10000);
      await cdp.send('Page.setWebLifecycleState', { state: 'active' });
      await sleep(1000);
      await resetWindow(page);
      await sleep(3000);
      const w = await collectWindow(page);
      R.freeze = { state: await sceneState(page), frames3s: w.frames, fps: w.fpsMean };
      await ctx.close();
    }
  }
  return { data, metrics };
}

/** S26 watched for 15 s with 0 / 5 / 20 dev bots (020 city): SSE events per second and frame times. */
export async function sseSuite(browser, profile) {
  const { ctx, page, cdp, net } = await freshMap(browser, profile);
  await api(page, 'DELETE', '/api/dev/city/bots').catch(() => {});
  await page.goto('/giai-tri');
  await waitVillage(page);
  await sleep(4000);
  const rows = [];
  for (const n of [0, 5, 20]) {
    if (n) {
      await api(page, 'DELETE', '/api/dev/city/bots').catch(() => {});
      await api(page, 'POST', '/api/dev/city/bots', { count: n, wander: true });
    }
    await sleep(3000);
    await resetWindow(page);
    const s0 = net.sse.length;
    const t0 = Date.now();
    await sleep(15000);
    const evs = net.sse.slice(s0);
    const secs = (Date.now() - t0) / 1000;
    const w = await collectWindow(page);
    const v = await village(page).catch(() => ({}));
    rows.push({
      bots: n,
      sseEventsPerSec: +(evs.length / secs).toFixed(1),
      sseKBPerSec: +(evs.reduce((a, [, , l]) => a + l, 0) / 1024 / secs).toFixed(2),
      fps: w.fpsMean,
      p5: w.fpsP5,
      p95ms: w.p95ms,
      jank100: w.jank100,
      longTaskMax: w.longTaskMax,
      mutPerSec: w.mutPerSec,
      draws: w.drawCallsMedian,
      scene: v.scene,
      heapMB: (await heap(cdp, false)).usedMB,
    });
  }
  await api(page, 'DELETE', '/api/dev/city/bots').catch(() => {});
  await ctx.close();
  return { data: { rows }, metrics: {} };
}

/** One load of a screen in an open page: goto → readiness mark, then the load summary (bytes, cache hits, long tasks). */
async function loadOnce(page, net, sc) {
  net.reqs.clear();
  const t0 = Date.now();
  await page.goto(sc.url, { waitUntil: 'commit' });
  const mark = await waitMark(page, sc.ready, 120000).catch((e) => ({ err: e.message }));
  const readyMs = Date.now() - t0;
  await sleep(1500);
  const load = await loadSummary(page, net);
  return {
    readyMs: mark.err || mark.t === undefined ? null : readyMs,
    longTaskMax: load.longTaskMaxLoad,
    kb: load.kb,
    requests: load.requests,
    cached: load.cached,
  };
}

/**
 * Cold load of each screen, then a second visit in the same browser context (about:blank in between, so it is a new
 * navigation with the HTTP cache warm — what a returning student gets). The service worker stays blocked like in every
 * suite: the 025 worker answers only page navigations, so assets come from the HTTP cache either way.
 */
export async function warmSuite(browser, profile, dir, screens) {
  const rows = {};
  const metrics = {};
  for (const id of screens) {
    const sc = SCREENS[id];
    const { ctx, page, net } = await open(browser, profile);
    try {
      await signInNewHv(browser, page);
      if (sc.prep) await sc.prep(page);
      const cold = await loadOnce(page, net, sc);
      await page.goto('about:blank');
      const warm = await loadOnce(page, net, sc);
      await shot(page, dir, `${profile}-${id}-warm`);
      rows[id] = { cold, warm };
      metrics[id] = { coldReadyMs: cold.readyMs, warmReadyMs: warm.readyMs };
    } catch (e) {
      rows[id] = { error: e.message.slice(0, 300) };
    }
    await ctx.close();
  }
  return { data: rows, metrics };
}
