/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API JSON and patch browser globals */
// Shared steps of the 025 QA scripts, set up as test-cases.md "Dữ liệu và tài khoản dùng chung" says: the browser's install
// offer (beforeinstallprompt) and "installed app" (display-mode: standalone) emulated by init scripts, iPhone / iPad user
// agents, offline / slow network, service-worker and cache inspection, class data through 005's API helpers. Not a test file.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { type Browser, type BrowserContext, type Page, devices, expect } from '@playwright/test';
import { api, call, classWithSets, mcq, set, uid } from '../../../005-exercises/testing/e2e/helpers';

export { api, call, uid };

export const ORIGIN = `http://127.0.0.1:${process.env['SAT_QA_PORT'] ?? 4173}`;
export const DESKTOP = { width: 1280, height: 800 };
export const PHONE = { width: 390, height: 844 };

export const IPHONE_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1';
export const IPAD_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15';

/** Screenshot evidence: into QA_SHOTS (the QA agent's run folder) or the replay run folder. */
export function shotDir(): string | undefined {
  return process.env.QA_SHOTS ?? (process.env.SAT_MODULE_RUN_DIR && join(process.env.SAT_MODULE_RUN_DIR, 'screenshots'));
}
export async function evidence(page: Page, tc: string, n: number | string = 1): Promise<void> {
  const dir = shotDir();
  if (!dir) return;
  mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: join(dir, `${tc}-${n}.png`) });
}

/* ---------- contexts ---------- */

const opened: BrowserContext[] = [];
export async function closeOpened() {
  for (const c of opened.splice(0)) await c.close().catch(() => undefined);
}

export interface Ctx {
  viewport?: { width: number; height: number };
  /** Emulate SAT opened from the installed app's icon: (display-mode: standalone) matches. */
  installed?: boolean;
  /** "iphone" = Playwright device "iPhone 13"; "ipad" = new iPad (Mac user agent + touch screen). */
  device?: 'iphone' | 'ipad';
}

/** `(display-mode: standalone)` answers matches: true; every other media query is the browser's own. */
export function standaloneScript() {
  const orig = window.matchMedia.bind(window);
  (window as any).matchMedia = (q: string) => {
    if (!/display-mode:\s*standalone/.test(q)) return orig(q);
    return {
      matches: true,
      media: q,
      onchange: null,
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
      dispatchEvent: () => false,
    };
  };
}
function ipadScript() {
  Object.defineProperty(Navigator.prototype, 'maxTouchPoints', { get: () => 5, configurable: true });
}

export async function newCtx(browser: Browser, o: Ctx = {}) {
  let opts: Record<string, unknown> = { viewport: o.viewport ?? PHONE, baseURL: ORIGIN };
  if (o.device === 'iphone') {
    const { defaultBrowserType: _ignored, ...d } = devices['iPhone 13'] as any;
    opts = { ...d, baseURL: ORIGIN, ...(o.viewport ? { viewport: o.viewport } : {}) };
  }
  if (o.device === 'ipad') opts = { ...opts, userAgent: IPAD_UA, hasTouch: true };
  const ctx = await browser.newContext(opts);
  opened.push(ctx);
  if (o.installed) await ctx.addInitScript(standaloneScript);
  if (o.device === 'ipad') await ctx.addInitScript(ipadScript);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  return { ctx, page };
}

/** Dev sign-in (a test precondition, not a user step). */
export async function signIn(page: Page, role: 'GV' | 'HV', userId?: string) {
  const r = await page.request.post('/api/dev/session', {
    data: userId ? { role, userId } : { role },
    headers: { Origin: ORIGIN },
  });
  expect(r.status(), await r.text()).toBe(201);
  return r.json();
}
export async function gvPage(browser: Browser, o: Ctx = {}) {
  const c = await newCtx(browser, { viewport: DESKTOP, ...o });
  const who = await signIn(c.page, 'GV');
  return { ...c, who };
}
export async function hvPage(browser: Browser, o: Ctx = {}, userId?: string) {
  const c = await newCtx(browser, o);
  const who = await signIn(c.page, 'HV', userId);
  return { ...c, who };
}
/** Signs in through A01 like a user (seed accounts). */
export async function loginOnA01(page: Page, email: string, password: string) {
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Mật khẩu').fill(password);
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
}
export const GV_LOGIN = ['lan@sat.dev', 'LanHSK2026'] as const;
export const HV_LOGIN = (n: 1 | 2 | 3) => [`hv${n}@sat.dev`, 'HocVien2026'] as const;

/* ---------- install offer ---------- */

/**
 * Dispatches the browser's install offer (Chromium headless never offers by itself). `outcome` = the user's choice in the
 * browser dialog; 'throw' = the browser refuses to open its dialog. Calls of prompt() are recorded in window.__promptCalls.
 */
export async function offerInstall(page: Page, outcome: 'accepted' | 'dismissed' | 'throw' = 'dismissed') {
  await page.evaluate((outcome) => {
    const w = window as any;
    w.__promptCalls ??= [];
    const ev = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      prompt: async () => {
        w.__promptCalls.push(performance.now());
        if (outcome === 'throw') throw new Error('NotAllowedError');
      },
      userChoice: Promise.resolve({ outcome: outcome === 'throw' ? 'dismissed' : outcome, platform: 'web' }),
    });
    window.dispatchEvent(ev);
  }, outcome);
}
export const promptCalls = (page: Page) => page.evaluate(() => ((window as any).__promptCalls ?? []) as number[]);
export const appInstalled = (page: Page) => page.evaluate(() => window.dispatchEvent(new Event('appinstalled')));

export const installButton = (page: Page) => page.getByRole('button', { name: 'Cài ứng dụng' });
export const guide = (page: Page) => page.getByRole('dialog', { name: 'Cài SAT lên màn hình chính' });
/** V26-105 (017 AC-17.1): the Store's entries that must no longer be on the HV header ("Cửa hàng" link / button, cart icon). */
export const cart = (page: Page) =>
  page
    .getByRole('banner')
    .getByRole('link', { name: 'Cửa hàng' })
    .or(page.getByRole('banner').getByRole('button', { name: 'Cửa hàng' }))
    .or(page.locator('header.hv-head svg[data-icon="cart"], header.hv-head a[href*="/tu-hoc/cua-hang"]'));
/** Every visible button / link of the HV header with its box (AC-2.2: "Cài ứng dụng" is the rightmost one). */
export async function headerButtons(page: Page) {
  return page.evaluate(() => {
    const head = [...document.querySelectorAll<HTMLElement>('header.hv-head')].find((h) => h.getBoundingClientRect().height > 0);
    if (!head) return [];
    return [...head.querySelectorAll<HTMLElement>('a, button, [role="button"], [role="link"]')]
      .filter((e) => {
        const r = e.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden';
      })
      .map((e) => {
        const r = e.getBoundingClientRect();
        return { name: (e.getAttribute('aria-label') ?? e.textContent ?? '').trim(), left: r.left, right: r.right, top: r.top, bottom: r.bottom };
      });
  });
}

/* ---------- service worker, caches, offline ---------- */

/** Waits until the service worker is active and controls this page (it claims clients on activation). */
export async function waitSw(page: Page) {
  await expect
    .poll(
      () =>
        page.evaluate(async () => {
          const reg = await navigator.serviceWorker.getRegistration();
          return reg?.active?.state === 'activated' && !!navigator.serviceWorker.controller && (await caches.keys()).length > 0;
        }),
      { timeout: 20_000 },
    )
    .toBe(true);
}
/** Every entry of every cache: { cacheName: [url…] } plus their total size in bytes. */
export async function cacheContents(page: Page) {
  return page.evaluate(async () => {
    const out: Record<string, string[]> = {};
    let bytes = 0;
    const bodies: string[] = [];
    for (const k of await caches.keys()) {
      const c = await caches.open(k);
      out[k] = [];
      for (const req of await c.keys()) {
        out[k].push(req.url);
        const res = await c.match(req);
        const buf = await res!.clone().arrayBuffer();
        bytes += buf.byteLength;
        if (/text|json|javascript|css|html/.test(res!.headers.get('content-type') ?? ''))
          bodies.push(new TextDecoder().decode(buf));
      }
    }
    return { entries: out, bytes, text: bodies.join('\n') };
  });
}
export const offlineHeading = (page: Page) => page.getByRole('heading', { name: 'Không có kết nối mạng' });
export async function expectOfflineState(page: Page) {
  await expect(offlineHeading(page)).toBeVisible();
  await expect(page.getByText('Kiểm tra Wi-Fi hoặc dữ liệu di động rồi thử lại.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Thử lại' })).toBeVisible();
  await expect(page.getByRole('alert').first()).toBeVisible();
}

/**
 * Code of the 3D scenes (three is bundled into the chibi `figure` chunk), the city / store / temple / story / game pages and the
 * PDF reader (AC-6.6, NFR-2) — file names of the Vite build, hash removed.
 */
export const HEAVY_CHUNK = /\/assets\/(figure|[a-z]+-scene|city-art|temple|temple-model|story-store|pdf|pdf\.worker\.min|VillagePage|StorePage|TemplePage|StoryPage|LuckyPage|RunPage|QuizPage|LobbyPage)-[\w-]{8}\.(m?js|css)$/;

/* ---------- a new release on the server ---------- */

/**
 * From now on the server answers as a NEW release: every page navigation gets the build's index.html whose entry script is
 * renamed to /assets/index-QAREL2xx.js (the same code + `window.__satRelease = 'new'`), and /sw.js changes by one comment.
 * Routed on the context so the service worker's own requests are answered too (Chromium). Rebuilding and restarting the
 * shared hermetic server inside a replay would break the other scripts, so the swap is done at the network edge.
 */
export async function serveNewRelease(ctx: BrowserContext, o: { renameInChunks?: boolean } = {}) {
  let oldEntry = '';
  if (o.renameInChunks)
    // the new release's other scripts import its own entry (index-QAREL2xx.js), never the old one
    await ctx.route('**/assets/*.js', async (route) => {
      const res = await route.fetch();
      const old = oldEntry.split('/').pop();
      const body = await res.text();
      await route.fulfill({ response: res, body: old ? body.split(old).join('index-QAREL2xx.js') : body });
    });
  await ctx.route(
    (url) => url.origin === ORIGIN && !url.pathname.startsWith('/api') && !/\.\w+$/.test(url.pathname),
    async (route) => {
      // the page's own navigation, or the same navigation fetched by the service worker (network first)
      const req = route.request();
      const navigation = req.resourceType() === 'document' || (!!req.serviceWorker() && req.method() === 'GET');
      if (!navigation) return route.continue();
      const res = await route.fetch();
      const html = await res.text();
      const m = html.match(/\/assets\/index-[\w-]{8}\.js/);
      if (m) oldEntry = m[0];
      await route.fulfill({ response: res, body: m ? html.replace(m[0], '/assets/index-QAREL2xx.js') : html });
    },
  );
  await ctx.route('**/assets/index-QAREL2xx.js', async (route) => {
    const res = await route.fetch({ url: `${ORIGIN}${oldEntry}` });
    await route.fulfill({ response: res, body: `window.__satRelease = 'new';\n${await res.text()}` });
  });
  await ctx.route('**/sw.js', async (route) => {
    const res = await route.fetch();
    await route.fulfill({ response: res, body: `${await res.text()}\n// release QAREL2\n` });
  });
  return { oldEntry: () => oldEntry };
}
/** File name of the entry script the page is running (the release). */
export const runningEntry = (page: Page) =>
  page.evaluate(() => (document.querySelector('script[type="module"][src*="/assets/index-"]') as HTMLScriptElement | null)?.getAttribute('src') ?? '');

/* ---------- data ---------- */

/** A class of the seeded students (hv1 … hv3) with one published Bài and one exercise set (deadline in 7 days). */
export async function classWithSet(gv: Page, students?: string[]) {
  const content = set([
    mcq('你好 nghĩa là gì?', [{ text: 'xin chào', correct: true }, { text: 'tạm biệt' }, { text: 'cảm ơn' }]),
    mcq('谢谢 nghĩa là gì?', [{ text: 'cảm ơn', correct: true }, { text: 'xin lỗi' }, { text: 'xin chào' }]),
  ]);
  return classWithSets(gv, [{ title: `Bộ QA ${uid()}`, content }], students ? { students } : {});
}
export const S02 = (cls: string) => `/hv/lop/${cls}`;
export const S05 = (cls: string, setId: string) => `/hv/lop/${cls}/bai-tap/${setId}`;
export const S11 = (cls: string, les: string) => `/hv/lop/${cls}/bai/${les}`;
export const T04 = (cls: string) => `/gv/lop-hoc/${cls}`;
export const T06 = (cur: string) => `/gv/giao-trinh/${cur}`;
export const T07 = (cur: string, les: string) => `/gv/giao-trinh/${cur}/bai/${les}/bai-hoc`;
export const T21 = (cur: string, les: string) => `/gv/giao-trinh/${cur}/bai/${les}/xem-truoc`;
/** "Đăng xuất" + its confirmation, from the screen that shows the button (T17 / S10). */
export async function logout(page: Page) {
  await page.getByRole('button', { name: 'Đăng xuất', exact: true }).first().click();
  await page.getByRole('alertdialog', { name: 'Đăng xuất khỏi SAT?' }).getByRole('button', { name: 'Đăng xuất' }).click();
  await expect(page).toHaveURL(/\/dang-nhap/, { timeout: 20_000 });
}
/** The toast region ("Thông báo"). */
export const toastRegion = (page: Page) => page.getByRole('region', { name: 'Thông báo' });

/**
 * A full course for the navigation cases: Bài 1 with a published step (text block, optional HTML) and a published set, a
 * class of the seeded HVs with a deadline, and the first HV's submitted set (S06).
 */
export async function fullCourse(gv: Page, stepHtml = '<p>你好</p>') {
  const h = await import('../../../005-exercises/testing/e2e/helpers');
  const cur = await h.newCurriculum(gv);
  const les = await h.newLesson(gv, cur.id);
  const stepId = await h.addItem(gv, les.id, 'lesson');
  await h.publishItem(gv, les.id, stepId, 'Bước 1', { goal: '', blocks: [{ id: 't', type: 'text', html: stepHtml }] });
  const content = set([mcq('你好 nghĩa là gì?', [{ text: 'xin chào', correct: true }, { text: 'tạm biệt' }])]);
  const setId = await h.publishedSet(gv, les.id, `Bộ QA ${uid()}`, content);
  await h.publishLesson(gv, les.id);
  const students = await h.studentIds(gv);
  const cls = await h.newClass(gv, cur.id, students);
  await h.setDeadline(gv, cls.id, setId, h.vnToday(7));
  return { cur: cur.id, les: les.id, step: stepId, set: setId, cls: cls.id, students };
}

/** Seeded HV ids hv1 … hv3 (by email) of the GV's workspace. */
export async function seededHvIds(gv: Page): Promise<Record<string, string>> {
  const res = await api<{ items: { id: string; email: string }[] }>(gv, 'GET', '/api/students');
  return Object.fromEntries(res.items.map((s) => [s.email, s.id]));
}
