/* global window, document, MutationObserver, WebGLRenderingContext, WebGL2RenderingContext, HTMLCanvasElement, requestAnimationFrame, devicePixelRatio */
// Browser harness helpers (Playwright + CDP). Measurement only: the app is driven like a user, never modified.
import { spawn, spawnSync } from 'node:child_process';
import { chromium } from '@playwright/test';
import { frameStats, percentile } from './analysis.mjs';

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const PROFILES = {
  desk1: { viewport: { width: 1280, height: 800 }, dpr: 1, cpu: 1, net: null },
  desk2: { viewport: { width: 1920, height: 1080 }, dpr: 2, cpu: 1, net: null },
  mid: {
    viewport: { width: 390, height: 844 },
    dpr: 3,
    mobile: true,
    cpu: 4,
    net: { offline: false, latency: 60, downloadThroughput: 9e6 / 8, uploadThroughput: 1.5e6 / 8 },
  },
  low: {
    viewport: { width: 360, height: 640 },
    dpr: 2,
    mobile: true,
    cpu: 6,
    net: {
      offline: false,
      latency: 150,
      downloadThroughput: 1.6e6 / 8,
      uploadThroughput: 0.75e6 / 8,
    },
  },
};

/* ---------- hermetic server ---------- */
let server = null;
let ORIGIN = '';

const isUp = () =>
  fetch(`${ORIGIN}/api/ready`).then(
    (r) => r.ok,
    () => false,
  );

export async function startServer(port, root) {
  ORIGIN = `http://127.0.0.1:${port}`;
  if (await isUp())
    throw new Error(`port ${port} is already serving something; pass --port <free port>`);
  server = spawn(process.execPath, ['tests/e2e/server.mjs'], {
    cwd: root,
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  const t0 = Date.now();
  for (;;) {
    if (server.exitCode !== null)
      throw new Error('perf server exited early (is the project built? run `sdd run build`)');
    if (await isUp()) return ORIGIN;
    if (Date.now() - t0 > 120_000) throw new Error('perf server did not become ready in 120 s');
    await sleep(500);
  }
}

export function stopServer() {
  if (!server || server.exitCode !== null) return;
  if (process.platform === 'win32')
    spawnSync('taskkill', ['/PID', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
  else server.kill('SIGTERM');
  server = null;
}

/* ---------- in-page instrumentation ---------- */
/** Installed before any page script: rAF sampler, long tasks, DOM mutations, WebGL draw counters, readiness probes. */
const INIT = () => {
  // lean QA hooks (apps/web/src/lib/qa-hooks.ts qaHooksLean): the screens publish only the state read here, not the
  // per-place projections the QA scripts need — measured as users get them
  window.__satQaLean = true;
  const W = (window.__perf = {
    frames: [],
    longtasks: [],
    muts: { child: 0, attrData: 0, attrStyle: 0, attrOther: 0, text: 0 },
    draws: 0,
    prims: 0,
    fd: [],
    canvases: [],
    ctxCount: 0,
    marks: {},
    lost: 0,
  });
  let last = 0;
  const loop = (t) => {
    if (last) {
      W.frames.push(t - last);
      W.fd.push([W.draws, W.prims]);
    }
    W.draws = 0;
    W.prims = 0;
    last = t;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  document.addEventListener('visibilitychange', () => {
    last = 0;
  });
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) W.longtasks.push([e.startTime, e.duration]);
    }).observe({ type: 'longtask', buffered: true });
  } catch {
    /* long tasks unsupported */
  }
  const startMO = () => {
    new MutationObserver((rs) => {
      for (const r of rs) {
        if (r.type === 'childList') W.muts.child++;
        else if (r.type === 'characterData') W.muts.text++;
        else if (r.attributeName === 'style') W.muts.attrStyle++;
        else if (r.attributeName && r.attributeName.startsWith('data-')) W.muts.attrData++;
        else W.muts.attrOther++;
      }
    }).observe(document, { subtree: true, childList: true, attributes: true, characterData: true });
  };
  if (document.documentElement) startMO();
  else document.addEventListener('DOMContentLoaded', startMO);
  const wrap = (proto) => {
    if (!proto) return;
    for (const name of [
      'drawElements',
      'drawArrays',
      'drawElementsInstanced',
      'drawArraysInstanced',
      'drawRangeElements',
    ]) {
      const orig = proto[name];
      if (!orig) continue;
      proto[name] = function (...a) {
        W.draws++;
        const mode = a[0];
        const count =
          name === 'drawRangeElements' ? a[3] : a[name.startsWith('drawArrays') ? 2 : 1];
        const inst = name.endsWith('Instanced') ? a[name === 'drawArraysInstanced' ? 3 : 4] : 1;
        if (mode === 4) W.prims += (count / 3) * (inst || 1);
        return orig.apply(this, a);
      };
    }
  };
  wrap(window.WebGLRenderingContext && WebGLRenderingContext.prototype);
  wrap(window.WebGL2RenderingContext && WebGL2RenderingContext.prototype);
  const gc = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
    const c = gc.call(this, type, ...rest);
    // keep only canvases still in the page, so the leak suite does not hold detached ones (and their listeners) itself
    W.canvases = W.canvases.filter((x) => x.isConnected);
    if (c && /webgl/.test(type) && !W.canvases.includes(this)) {
      W.canvases.push(this);
      W.ctxCount++;
      this.addEventListener('webglcontextlost', () => W.lost++);
    }
    return c;
  };
  // readiness probes: first time each holds, ms since navigation start
  const probes = {
    screen: () => !!document.querySelector('[data-screen]'),
    glcanvas: () => W.canvases.some((c) => c.isConnected && c.width > 0),
    village: () => {
      const el = document.querySelector('[data-village]');
      if (!el || document.querySelector('.village-loading')) return false;
      try {
        return /^(3d|2d|still)$/.test(JSON.parse(el.getAttribute('data-village') || '{}').scene);
      } catch {
        return false;
      }
    },
    booth: () => !!document.querySelector('[data-booth="ready"]'),
    game: () => !!document.querySelector('[data-game-state]'),
    quiz: () => !!document.querySelector('[data-quiz-state]'),
    story: () => {
      const el = document.querySelector('[data-screen="S31"][data-story]');
      if (!el) return false;
      try {
        return /^(await|stage|finished|review)$/.test(
          JSON.parse(el.getAttribute('data-story') || '{}').phase,
        );
      } catch {
        return false;
      }
    },
    temple: () => !!document.querySelector('.temple-stage__host[data-you]'),
    lobby: () =>
      [...document.querySelectorAll('button')].some((b) => b.textContent?.trim() === 'Vào chơi'),
    error3d: () => !!document.querySelector('[data-scene3d="error"]'),
  };
  const iv = setInterval(() => {
    let left = 0;
    for (const [k, f] of Object.entries(probes)) {
      if (W.marks[k] !== undefined) continue;
      left++;
      try {
        if (f()) W.marks[k] = Math.round(performance.now());
      } catch {
        /* probe not ready */
      }
    }
    if (!left || performance.now() > 90_000) clearInterval(iv);
  }, 50);
};

export async function launch() {
  return chromium.launch({
    args: [
      '--use-angle=d3d11',
      '--enable-gpu',
      '--ignore-gpu-blocklist',
      '--enable-precise-memory-info',
    ],
  });
}

/** New context + page for a profile with CDP throttling. `block` = URL glob whose requests are aborted. */
export async function open(browser, profileName, { block } = {}) {
  const p = PROFILES[profileName];
  const ctx = await browser.newContext({
    viewport: p.viewport,
    deviceScaleFactor: p.dpr,
    isMobile: !!p.mobile,
    hasTouch: !!p.mobile,
    baseURL: ORIGIN,
    serviceWorkers: 'block',
  });
  const page = await ctx.newPage();
  await page.addInitScript(INIT);
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning')
      errors.push(m.type() + ': ' + m.text().slice(0, 200));
  });
  if (block) await page.route(block, (r) => r.abort());
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Performance.enable');
  if (p.cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: p.cpu });
  if (p.net) await cdp.send('Network.emulateNetworkConditions', p.net);
  const net = { reqs: new Map(), sse: [] };
  cdp.on('Network.requestWillBeSent', (e) =>
    net.reqs.set(e.requestId, { url: e.request.url, type: e.type, bytes: 0 }),
  );
  cdp.on('Network.responseReceived', (e) => {
    const r = net.reqs.get(e.requestId);
    if (r) {
      r.type = e.type;
      if (e.response.fromDiskCache || e.response.fromServiceWorker) r.cached = true;
    }
  });
  cdp.on('Network.requestServedFromCache', (e) => {
    const r = net.reqs.get(e.requestId);
    if (r) r.cached = true;
  });
  cdp.on('Network.loadingFinished', (e) => {
    const r = net.reqs.get(e.requestId);
    if (r) r.bytes = e.encodedDataLength;
  });
  cdp.on('Network.eventSourceMessageReceived', (e) =>
    net.sse.push([Date.now(), e.eventName, (e.data || '').length]),
  );
  return { ctx, page, cdp, net, errors };
}

/* ---------- API helpers (dev endpoints of the hermetic server) ---------- */
export async function api(page, method, path, data) {
  const res = await page.request.fetch(path, { method, data, headers: { Origin: ORIGIN } });
  const t = await res.text();
  let body = t;
  try {
    body = t ? JSON.parse(t) : null;
  } catch {
    /* plain text body */
  }
  if (res.status() >= 300) throw new Error(`${method} ${path} ${res.status()} ${t.slice(0, 200)}`);
  return body;
}
const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/** A fresh activated HV of the seeded workspace, signed in on `page` (the seeded GV creates it). */
export async function signInNewHv(browser, page) {
  const g = await browser.newContext({ baseURL: ORIGIN });
  const gp = await g.newPage();
  await api(gp, 'POST', '/api/dev/session', { role: 'GV' });
  const s = await api(gp, 'POST', '/api/students', {
    displayName: `HV Perf ${uid()}`,
    email: `hvperf+${uid()}@sat.dev`,
  });
  await api(gp, 'POST', `/api/students/${s.id}/activate`);
  await g.close();
  await api(page, 'POST', '/api/dev/session', { role: 'HV', userId: s.id });
  return s.id;
}
/** 020 rules + 023 daily box acknowledged so S26 opens without a box. */
export async function quietMap(page) {
  await api(page, 'POST', '/api/city/rules').catch(() => {});
  const today = await api(page, 'GET', '/api/missions/today').catch(() => null);
  const day = today?.day ?? today?.missions?.day;
  if (day) await api(page, 'POST', '/api/missions/seen', { what: 'box', day }).catch(() => {});
}
export const seedVocabulary = (page) =>
  api(page, 'POST', '/api/dev/game/vocabulary', { preset: 'sample' }).catch(() => {});
export const setWallet = (page, balance) => api(page, 'POST', '/api/dev/game/wallet', { balance });

/* ---------- measurement ---------- */
export async function resetWindow(page) {
  await page.evaluate(() => {
    const W = window.__perf;
    W.frames = [];
    W.fd = [];
    W.longtasks = [];
    W.muts = { child: 0, attrData: 0, attrStyle: 0, attrOther: 0, text: 0 };
    W.winStart = performance.now();
  });
}
/** Window since resetWindow: frame stats, long tasks, mutations/s, draws/frame. */
export async function collectWindow(page) {
  const raw = await page.evaluate(() => {
    const W = window.__perf;
    const dur = performance.now() - (W.winStart ?? 0);
    const lt = W.longtasks.filter(([s]) => s >= (W.winStart ?? 0));
    const cv = W.canvases.filter((c) => c.isConnected).map((c) => ({ w: c.width, h: c.height }));
    return {
      frames: W.frames.slice(),
      fd: W.fd.slice(),
      lt,
      muts: { ...W.muts },
      dur,
      cv,
      ctxCount: W.ctxCount,
      lost: W.lost,
      dpr: devicePixelRatio,
    };
  });
  const fs = frameStats(raw.frames);
  const f = raw.frames.filter((x) => x > 0 && x < 5000).sort((a, b) => a - b);
  const draws = raw.fd
    .map((x) => x[0])
    .filter((x) => x > 0)
    .sort((a, b) => a - b);
  const tris = raw.fd
    .map((x) => x[1])
    .filter((x) => x > 0)
    .sort((a, b) => a - b);
  const secs = raw.dur / 1000;
  const muts = Object.values(raw.muts).reduce((a, b) => a + b, 0);
  return {
    seconds: +secs.toFixed(1),
    ...fs,
    p50ms: +(percentile(f, 0.5) ?? 0).toFixed(1),
    p99ms: +(percentile(f, 0.99) ?? 0).toFixed(1),
    maxMs: Math.round(f[f.length - 1] ?? 0),
    jank50: f.filter((x) => x > 50).length,
    longTasks: raw.lt.length,
    longTaskMs: Math.round(raw.lt.reduce((a, [, d]) => a + d, 0)),
    longTaskMax: Math.round(Math.max(0, ...raw.lt.map(([, d]) => d))),
    mutPerSec: +(muts / secs).toFixed(1),
    drawCallsMedian: percentile(draws, 0.5),
    drawFramesShare: +(draws.length / Math.max(1, raw.fd.length)).toFixed(2),
    trianglesMedian: tris.length ? Math.round(percentile(tris, 0.5)) : null,
    canvases: raw.cv,
    webglContextsCreated: raw.ctxCount,
    contextsLost: raw.lost,
    dpr: raw.dpr,
  };
}
export async function heap(cdp, gc = true) {
  if (gc) {
    await cdp.send('HeapProfiler.collectGarbage');
    await cdp.send('HeapProfiler.collectGarbage');
  }
  const h = await cdp.send('Runtime.getHeapUsage');
  const m = await cdp.send('Performance.getMetrics');
  const g = (n) => m.metrics.find((x) => x.name === n)?.value;
  return {
    usedMB: +(h.usedSize / 2 ** 20).toFixed(1),
    nodes: g('Nodes'),
    listeners: g('JSEventListeners'),
    docs: g('Documents'),
  };
}
/** Load summary: marks, FCP, encoded bytes by kind, request count, long tasks until the last readiness mark. */
export async function loadSummary(page, net) {
  const pg = await page.evaluate(() => {
    const W = window.__perf;
    const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime;
    return { marks: W.marks, fcp: fcp && Math.round(fcp), lt: W.longtasks.slice() };
  });
  const kb = { js: 0, css: 0, font: 0, img: 0, api: 0, other: 0 };
  let requests = 0;
  let cached = 0;
  for (const r of net.reqs.values()) {
    if (r.type === 'EventSource') continue;
    if (r.cached) cached++;
    const u = r.url;
    const kind = /\.js(\?|$)/.test(u)
      ? 'js'
      : /\.css(\?|$)/.test(u)
        ? 'css'
        : /\.(woff2?|ttf|otf)(\?|$)|fonts\.g/.test(u)
          ? 'font'
          : /\.(png|jpe?g|svg|webp|gif|ico)(\?|$)/.test(u)
            ? 'img'
            : /\/api\//.test(u)
              ? 'api'
              : 'other';
    kb[kind] += (r.bytes || 0) / 1024;
    requests++;
  }
  const lastReady = Math.max(0, ...Object.values(pg.marks).filter((x) => typeof x === 'number'));
  const ltLoad = pg.lt.filter(([s]) => s <= lastReady + 500);
  return {
    marks: pg.marks,
    fcp: pg.fcp,
    kb: Object.fromEntries(Object.entries(kb).map(([n, v]) => [n, +v.toFixed(1)])),
    requests,
    cached,
    longTasksLoad: ltLoad.length,
    longTaskMaxLoad: Math.round(Math.max(0, ...ltLoad.map(([, d]) => d))),
  };
}
export async function waitMark(page, name, timeout = 90_000) {
  await page.waitForFunction(
    (n) => window.__perf?.marks?.[n] !== undefined || window.__perf?.marks?.error3d !== undefined,
    name,
    { timeout, polling: 200 },
  );
  return page.evaluate(
    (n) => ({ t: window.__perf.marks[n], err: window.__perf.marks.error3d }),
    name,
  );
}
export async function village(page) {
  const raw = await page.locator('[data-village]').first().getAttribute('data-village');
  return JSON.parse(raw ?? '{}');
}
export async function villageReady(page) {
  const v = await village(page).catch(() => ({}));
  return /^(3d|2d|still)$/.test(v.scene ?? '') && !(await page.locator('.village-loading').count());
}
export async function waitVillage(page, ms = 90_000) {
  const t = Date.now();
  while (Date.now() - t < ms) {
    if (await villageReady(page)) return Date.now() - t;
    await sleep(100);
  }
  return null;
}
export async function shot(page, dir, name) {
  const p = `${dir}/${name}.png`;
  await page.screenshot({ path: p }).catch(() => {});
  return p;
}
/** Click the centre of a locator once it has stopped moving (3D labels drift while the camera settles). */
export async function clickAt(page, loc, timeout = 15000) {
  await loc.waitFor({ state: 'visible', timeout });
  let prev = '';
  for (let k = 0; k < 20; k++) {
    const b = JSON.stringify(await loc.boundingBox());
    if (b === prev) break;
    prev = b;
    await sleep(50);
  }
  const b = await loc.boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
}
export async function gpuInfo(page) {
  return page.evaluate(() => {
    const c = document.createElement('canvas').getContext('webgl2');
    const e = c?.getExtension('WEBGL_debug_renderer_info');
    return e ? c.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'n/a';
  });
}
