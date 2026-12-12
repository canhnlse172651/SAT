/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API / data-attribute JSON */
// Shared steps of the 019 QA scripts (S26 "Giải trí", S27 lobbies), set up as test-cases.md "Dữ liệu và tài khoản dùng chung"
// says. Not a test file. House style of specs/024-*/testing/e2e/helpers.ts.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { type Browser, type BrowserContext, type Page, chromium, expect } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';

export const ORIGIN = `http://127.0.0.1:${process.env.SAT_QA_PORT ?? '4173'}`;
export const HD = { width: 1280, height: 720 };
export const PHONE = { width: 390, height: 844 };
export const SMALL = { width: 360, height: 640 };
export const BIG = { width: 430, height: 932 };
export const FULL = { width: 1920, height: 1080 };

export const MAP = '/giai-tri';
export const RUNNER = '/giai-tri/chay-cung-chibi';
export const QUIZ = '/giai-tri/ai-la-trieu-phu';
export const NOT_FOUND_TEXT = 'Không tìm thấy nội dung bạn yêu cầu.';
export const MAP_2D_NOTE = 'Thiết bị của bạn không hiển thị được bản đồ 3D. Bạn vẫn dùng được đầy đủ.';

/** The 19 buildings in §7 order (the `data-item` of their floating names). */
export const ITEMS = [
  'runner', 'quiz', 'store', 'soon1', 'soon2', 'soon3', 'lucky',
  'conv1', 'conv2', 'conv3', 'conv4', 'conv5', 'conv6', 'conv7',
  'airport', 'station', 'temple', 'community', 'farm',
] as const;
export const MAIN_ROWS = [
  'Khu trò chơi', 'Cửa hàng', 'Công viên', 'Số may mắn', 'Giao tiếp', 'Chùa', 'Nhà sinh hoạt cộng đồng', 'Trang trại bò sữa',
];
export const PARK_ROWS = ['Quảng trường', 'Hồ và cầu gỗ', 'Chòi nghỉ mát'];
export const TALK_ROWS = [
  'Nhà hàng', 'Khách sạn', 'Siêu thị & chợ', 'Trà sữa & cà phê', 'Đi lại & hỏi đường', 'Bệnh viện & nhà thuốc',
  'Ngân hàng & bưu điện', 'Ga tàu', 'Sân bay',
];

export const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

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
/**
 * Visual expectations only a look at the screenshots can settle (3D canvas). The QA agent records what it saw in its run
 * (true = as the test case expects); the replay re-takes the screenshots and keeps the verdict.
 */
export function judged(tc: string, seen: Record<string, boolean>) {
  for (const [what, ok] of Object.entries(seen)) expect.soft(ok, `${tc} (screenshots): ${what}`).toBe(true);
}

/* ---------- raw API ---------- */

export async function call(page: Page, method: string, path: string, data?: unknown) {
  const res = await page.request.fetch(path, { method, data, headers: { Origin: ORIGIN } });
  const text = await res.text();
  let body: any = text;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    /* not JSON */
  }
  return { status: res.status(), body };
}
export async function api<T = any>(page: Page, method: string, path: string, data?: unknown, status?: number): Promise<T> {
  const r = await call(page, method, path, data);
  if (status !== undefined) expect(r.status, `${method} ${path} → ${JSON.stringify(r.body)}`).toBe(status);
  else expect(r.status, `${method} ${path} → ${JSON.stringify(r.body)}`).toBeLessThan(300);
  return r.body as T;
}

/* ---------- sessions ---------- */

const opened: BrowserContext[] = [];
let gpu: Browser | null = null;
export async function closeOpened() {
  for (const c of opened.splice(0)) await c.close().catch(() => undefined);
  if (gpu) await gpu.close().catch(() => undefined);
  gpu = null;
}
/** Chromium on the machine's GPU (ANGLE / D3D11) like a real device; SwiftShader would draw S26 at a few fps. */
async function deviceBrowser(fallback: Browser, args: string[] = []): Promise<Browser> {
  if (process.env.QA_SWIFTSHADER) return fallback;
  if (args.length) {
    const b = await chromium.launch({ args });
    const close = b.close.bind(b);
    extra.push(close);
    return b;
  }
  gpu ??= await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  return gpu;
}
const extra: Array<() => Promise<void>> = [];
export async function closeExtra() {
  for (const c of extra.splice(0)) await c().catch(() => undefined);
}

export interface HvOptions {
  viewport?: { width: number; height: number };
  /** Bản 2D: Chromium `--disable-webgl --disable-3d-apis`. */
  noWebGL?: boolean;
  reducedMotion?: boolean;
  deviceScaleFactor?: number;
  hasTouch?: boolean;
}

export async function newPage(browser: Browser, o: HvOptions = {}) {
  const b = o.noWebGL ? await deviceBrowser(browser, ['--disable-webgl', '--disable-3d-apis']) : await deviceBrowser(browser);
  const ctx = await b.newContext({
    viewport: o.viewport ?? PHONE,
    baseURL: ORIGIN,
    deviceScaleFactor: o.deviceScaleFactor,
    hasTouch: o.hasTouch,
    reducedMotion: o.reducedMotion ? 'reduce' : 'no-preference',
  });
  opened.push(ctx);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  return { ctx, page };
}

/** The seeded GV (Cô Lan) through the dev session. */
export async function gv(browser: Browser, o: HvOptions = {}) {
  const { ctx, page } = await newPage(browser, { viewport: HD, ...o });
  await api(page, 'POST', '/api/dev/session', { role: 'GV' }, 201);
  return { ctx, page };
}

/** A brand-new activated HV of the seeded workspace (no class, clean data). */
export async function newHv(browser: Browser, o: HvOptions = {}) {
  const g = await newPage(browser, { viewport: HD });
  await api(g.page, 'POST', '/api/dev/session', { role: 'GV' }, 201);
  const name = `HV QA ${uid()}`;
  const s = await api<{ id: string }>(g.page, 'POST', '/api/students', { displayName: name, email: `hv+${uid()}@sat.dev` });
  await api(g.page, 'POST', `/api/students/${s.id}/activate`);
  await g.ctx.close();
  const { ctx, page } = await newPage(browser, o);
  await api(page, 'POST', '/api/dev/session', { role: 'HV', userId: s.id }, 201);
  return { ctx, page, id: s.id, name };
}

/** Sets the signed-in HV's xu balance (no transaction). */
export async function setBalance(page: Page, balance: number) {
  await api(page, 'POST', '/api/dev/game/wallet', { balance });
}
/** VOC30 (HSK 1: 30 words, HSK 2: 12 words). */
export async function voc30(page: Page) {
  await api(page, 'POST', '/api/dev/game/vocabulary', { preset: 'sample' });
}

/* ---------- S26 ---------- */

export async function village(page: Page): Promise<any> {
  // bounded (≤ 5 s, test-cases.md V26-96): a building tap that changed screen must fail fast, not look like a frozen page
  const raw = await page.locator('[data-village]').first().getAttribute('data-village', { timeout: 5000 });
  return JSON.parse(raw ?? '{}');
}
/** Opens S26 and closes 020's rules box / 023's daily box like a user; waits for the 3D map (or 2D). */
export async function openMap(page: Page, scene: 'ready' | 'none' = 'ready') {
  await page.goto(MAP);
  if (scene === 'ready') await waitScene(page);
  await dismissMapBoxes(page);
}
export async function waitScene(page: Page, timeout = 30_000) {
  await expect
    .poll(async () => (await village(page).catch(() => ({}))).scene, { timeout })
    .toMatch(/^(3d|2d|still)$/);
  await page.waitForTimeout(600);
}
export async function dismissMapBoxes(page: Page) {
  // 020's rules box first, then 023's daily box (a busy machine may show them late): close each as a user would
  const ok = page.getByRole('button', { name: 'Tôi đã hiểu' });
  const later = page.getByRole('button', { name: 'Để sau' });
  let quiet = 0;
  for (let k = 0; k < 80 && quiet < 6; k++) {
    let acted = false;
    for (const btn of [ok, later])
      if (await btn.isVisible().catch(() => false)) {
        acted = true;
        await btn.click({ timeout: 1500 }).catch(() => undefined);
      }
    if (acted) quiet = 0;
    else quiet++;
    await page.waitForTimeout(500);
  }
  await expect(page.getByRole('dialog')).toHaveCount(0);
}
/** Waits until the chibi has started and then finished a walk. */
export async function waitWalk(page: Page, timeout = 40_000) {
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 10_000 }).toBe(true);
  await expect.poll(async () => (await village(page)).player.walking, { timeout }).toBe(false);
}
/** Samples `[data-village]` every `ms` until the chibi stops (or `max` ms). */
export async function track(page: Page, ms = 100, max = 40_000) {
  const out: any[] = [];
  const t0 = Date.now();
  let started = false;
  while (Date.now() - t0 < max) {
    const v = await village(page);
    out.push({ t: Date.now() - t0, ...v });
    if (v.player?.walking) started = true;
    if (started && !v.player?.walking) break;
    if (!started && Date.now() - t0 > 3000) break;
    await page.waitForTimeout(ms);
  }
  return out;
}
export const guideButton = (page: Page) => page.getByRole('button', { name: 'Chỉ đường', exact: true });
/** "Chỉ đường" → row `name` (and `sub` of a group row). */
export async function guideTo(page: Page, name: string, sub?: string) {
  await clickAt(page, guideButton(page));
  await clickAt(page, page.getByRole('menuitem', { name, exact: true }));
  if (sub) await clickAt(page, page.getByRole('menuitem', { name: sub, exact: true }));
}
/**
 * A mouse click at the middle of a visible element, once its box is steady — like a user. Locator.click() first runs
 * Playwright's scroll-into-view, which sometimes scrolls S26's overflow-hidden .village box by hundreds of px (QA run
 * 2026-12-03-1107 part 2: [749, 377] after choosing a menu row), shifting the whole map; a user's click never does that.
 */
export async function clickAt(page: Page, loc: ReturnType<Page['locator']>) {
  await loc.waitFor({ state: 'visible' });
  let prev = '';
  for (let k = 0; k < 20; k++) {
    const b = JSON.stringify(await loc.boundingBox());
    if (b === prev) break;
    prev = b;
    await page.waitForTimeout(50);
  }
  const b = (await loc.boundingBox())!;
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
}
export const label = (page: Page, id: string) => page.locator(`.village-label[data-item="${id}"]`);
/** Clicks a tap point of the map (screen px of the host = page px). */
export async function tap(page: Page, p: [number, number]) {
  await page.mouse.click(p[0], p[1]);
}
/** A point on a building's body: halfway between the anchor under its floating name and its door point on screen. */
export async function bodyPoint(page: Page, id: string, frac = 0.5): Promise<[number, number]> {
  const b = (await label(page, id).boundingBox())!;
  const v = await village(page);
  const raised = Number(v.labels?.[id] ?? 0);
  const d = v.doors[id] as number[];
  const ax = b.x + b.width / 2;
  const ay = b.y + b.height + raised;
  return [ax + (d[2]! - ax) * frac, ay + (d[3]! - ay) * frac];
}
export async function tapBody(page: Page, id: string) {
  const [x, y] = await bodyPoint(page, id);
  await page.mouse.click(x, y);
}
/** One mouse drag (press – move – release) by (dx, dy) starting at (x, y). */
export async function drag(page: Page, x: number, y: number, dx: number, dy: number, steps = 10) {
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let s = 1; s <= steps; s++) await page.mouse.move(x + (dx * s) / steps, y + (dy * s) / steps);
  await page.mouse.up();
  await page.waitForTimeout(200);
}
export const dist = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);

/* ---------- 018 round ---------- */

/** Starts an 018 round through the API (bet 50, HSK 1) — the HV needs VOC30 and ≥ 50 xu. */
export async function quizRound(page: Page, bet = 50): Promise<any> {
  return api(page, 'POST', '/api/game/quiz/rounds', { level: 1, bet, sound: false, requestId: crypto.randomUUID() });
}
export async function quizQuit(page: Page) {
  const lobby = await api(page, 'GET', '/api/game/quiz');
  if (lobby.round) await api(page, 'POST', `/api/game/quiz/rounds/${lobby.round.roundId}/quit`, {});
}

/* ---------- workspace B ---------- */

/** A second GV (workspace B) signed up through A02's API. */
export async function newWorkspace(browser: Browser) {
  const { ctx, page } = await newPage(browser, { viewport: HD });
  await call(page, 'DELETE', '/api/dev/throttles');
  const s = await api<{ workspace: { id: string } }>(page, 'POST', '/api/auth/register', {
    displayName: 'Cô Bình',
    email: `gvqa+${uid()}@sat.dev`,
    password: 'Binh2026x',
    passwordConfirm: 'Binh2026x',
  });
  return { ctx, page, workspaceId: s.workspace.id };
}
/** A new activated HV of the workspace of the GV signed in on `gvPage`. */
export async function hvOf(browser: Browser, gvPage: Page, o: HvOptions = {}) {
  const name = `HV QA ${uid()}`;
  const s = await api<{ id: string }>(gvPage, 'POST', '/api/students', { displayName: name, email: `hv+${uid()}@sat.dev` });
  await api(gvPage, 'POST', `/api/students/${s.id}/activate`);
  const { ctx, page } = await newPage(browser, o);
  await api(page, 'POST', '/api/dev/session', { role: 'HV', userId: s.id }, 201);
  return { ctx, page, id: s.id, name };
}
/** Bounding boxes of the visible floating names. */
export async function labelBoxes(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('.village-label[data-item]')]
      .filter((el) => getComputedStyle(el).visibility !== 'hidden' && el.offsetParent !== null)
      .map((el) => {
        const r = el.getBoundingClientRect();
        return { id: el.dataset.item!, x: r.x, y: r.y, w: r.width, h: r.height, raised: el.hasAttribute('data-raised') };
      })
      .filter((b) => b.x + b.w > 0 && b.y + b.h > 0 && b.x < innerWidth && b.y < innerHeight),
  );
}
export const overlap = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

/** Drags the map (≥ 40 px drags, never a tap) until building `id`'s floating name sits near the middle and is shown. */
export async function bringIntoView(page: Page, id: string) {
  const vp = page.viewportSize()!;
  for (let k = 0; k < 6; k++) {
    const b = await label(page, id).boundingBox();
    const under = await label(page, id).evaluate((el) => el.hasAttribute('data-under-bar'));
    if (!b) return;
    const dx = vp.width / 2 - (b.x + b.width / 2);
    const dy = vp.height * 0.55 - (b.y + b.height / 2);
    if (!under && Math.abs(dx) < vp.width * 0.3 && Math.abs(dy) < vp.height * 0.3) return;
    const cx = Math.max(-vp.width * 0.4, Math.min(vp.width * 0.4, dx));
    const cy = Math.max(-vp.height * 0.4, Math.min(vp.height * 0.4, dy));
    await drag(page, vp.width / 2 - cx / 2, vp.height / 2 - cy / 2, cx, cy, 10);
    await page.waitForTimeout(400);
  }
}

/* ---------- 020 private chat (part 2 of run 2026-12-03-1107) ---------- */

/** A click at the element's current middle without waiting for it to stand still (a floating button over a chibi). */
export async function clickNow(page: Page, loc: ReturnType<Page['locator']>) {
  await loc.waitFor({ state: 'visible' });
  const b = (await loc.boundingBox())!;
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
}
/** HV `from` (on S26, near `to`) invites `to` through the floating "Trò chuyện" button over `to`'s chibi; `to` accepts. */
export async function inviteAndAccept(from: { page: Page }, to: { page: Page; name: string }) {
  await clickNow(from.page, from.page.getByRole('button', { name: `Trò chuyện với ${to.name}` }).first());
  await clickAt(to.page, to.page.getByRole('button', { name: 'Đồng ý' }));
}
/** 020's rules accepted and 023's daily box marked seen through the API, so S26 opens without a box over it. */
export async function quietMap(page: Page) {
  await api(page, 'POST', '/api/city/rules');
  const today = await api(page, 'GET', '/api/missions/today');
  const day = today?.day ?? today?.missions?.day;
  if (day) await call(page, 'POST', '/api/missions/seen', { what: 'box', day });
  return day as string | undefined;
}
/** The rgb colours of a screenshot `png` at the given image pixels (decoded in the page). */
export async function pixelsAt(page: Page, png: Buffer, pts: [number, number][]): Promise<[number, number, number][]> {
  return page.evaluate(
    async ([src, p]) => {
      const img = new Image();
      img.src = src as string;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = img.width;
      c.height = img.height;
      const g = c.getContext('2d')!;
      g.drawImage(img, 0, 0);
      return (p as [number, number][]).map(([x, y]) => { const d = g.getImageData(Math.floor(x), Math.floor(y), 1, 1).data; return [d[0]!, d[1]!, d[2]!] as [number, number, number]; });
    },
    [`data:image/png;base64,${png.toString('base64')}`, pts] as const,
  );
}
/** WCAG relative luminance / contrast of two rgb triples. */
export const lum = (c: [number, number, number]) => {
  const [r, g, b] = c.map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const ratio = (a: [number, number, number], b: [number, number, number]) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x) as [number, number];
  return (l1 + 0.05) / (l2 + 0.05);
};
/** Hides the 3D canvas and paints the map block one colour (the test backgrounds of TC-060 / 094 / 098). */
export async function plainBackdrop(page: Page, colour: string | null) {
  await page.evaluate((c) => {
    let st = document.getElementById('qa-backdrop') as HTMLStyleElement | null;
    if (!c) { st?.remove(); return; }
    if (!st) { st = document.createElement('style'); st.id = 'qa-backdrop'; document.head.append(st); }
    st.textContent = `.village canvas { visibility: hidden !important; } .village, .village-map { background: ${c} !important; }`;
  }, colour);
  await page.waitForTimeout(300);
}
/**
 * Contrast measured on a screenshot: for each rect, the background = the commonest colour (4-bit buckets) of its pixels,
 * the foreground = its pixel of highest contrast against that background; returns the WCAG ratio. With `ring`, the rect
 * is a round button: foreground = its edge (the best of the ring 0.5 – 3 px inside the box: border or glass fill), background = 5 px outside it (past the soft shadow).
 */
export async function shotContrast(page: Page, png: Buffer, rects: { x: number; y: number; w: number; h: number; ring?: boolean }[]): Promise<number[]> {
  return page.evaluate(
    async ([src, rs]) => {
      const img = new Image();
      img.src = src as string;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = img.width;
      c.height = img.height;
      const g = c.getContext('2d')!;
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      const px = (x: number, y: number) => { const i = (Math.floor(y) * c.width + Math.floor(x)) * 4; return [d[i]!, d[i + 1]!, d[i + 2]!]; };
      const L = (p: number[]) => { const [r, gg, b] = p.map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r! + 0.7152 * gg! + 0.0722 * b!; };
      const R = (a: number[], b: number[]) => { const [l1, l2] = [L(a), L(b)].sort((x, y) => y - x); return (l1! + 0.05) / (l2! + 0.05); };
      const common = (ps: number[][]) => {
        const m = new Map<string, { n: number; p: number[] }>();
        for (const p of ps) { const k = p.map((v) => v >> 4).join(','); const e = m.get(k); if (e) e.n++; else m.set(k, { n: 1, p }); }
        return [...m.values()].sort((a, b) => b.n - a.n)[0]!.p;
      };
      return (rs as any[]).map((r) => {
        if (r.ring) {
          const cx = r.x + r.w / 2, cy = r.y + r.h / 2, rad = Math.min(r.w, r.h) / 2;
          const per: number[] = [];
          for (let k = 0; k < 24; k++) {
            const a = (k / 24) * Math.PI * 2;
            const at = (rr: number) => px(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
            const edge = [rad - 0.5, rad - 1, rad - 1.5, rad - 2, rad - 3].map(at);
            const out = at(rad + 5);
            per.push(Math.max(...edge.map((e) => R(e, out))));
          }
          // the median over 24 directions: a single direction is often an antialiased half pixel of the round edge
          per.sort((p, q) => p - q);
          return per[12]!;
        }
        const ps: number[][] = [];
        for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) ps.push(px(x, y));
        const bg = common(ps);
        return Math.max(...ps.map((p) => R(p, bg)));
      });
    },
    [`data:image/png;base64,${png.toString('base64')}`, rects] as const,
  );
}
/** Drags the map until the published spot `k` (`spots` of [data-village]) is well inside the window on the canvas; returns it. */
export async function spotInView(page: Page, k: string): Promise<[number, number]> {
  const vp = page.viewportSize()!;
  for (let n = 0; n < 10; n++) {
    const s = (await village(page)).spots[k] as [number, number];
    const inside = s[0] > 80 && s[0] < vp.width - 90 && s[1] > 90 && s[1] < vp.height - 100;
    const top = inside ? await page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.tagName, s) : null;
    if (top === 'CANVAS') return s;
    if (inside) {
      // a floating name or a chibi over the spot: the nearest point around it with the map on top
      for (const r of [6, 10, 14])
        for (let a = 0; a < 8; a++) {
          const q: [number, number] = [s[0] + r * Math.cos((a * Math.PI) / 4), s[1] + r * Math.sin((a * Math.PI) / 4)];
          if ((await page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.tagName, q)) === 'CANVAS') return q;
        }
    }
    const dx = inside ? 60 : Math.max(-vp.width * 0.4, Math.min(vp.width * 0.4, vp.width / 2 - s[0]));
    const dy = inside ? 40 : Math.max(-vp.height * 0.35, Math.min(vp.height * 0.35, vp.height / 2 - s[1]));
    await drag(page, vp.width / 2, vp.height / 2, dx, dy, 12);
    await page.waitForTimeout(400);
  }
  throw new Error(`spot ${k} not brought into view`);
}

/* ---------- V26-96 / V26-99: the 3D error screen, chunk counting, context loss ---------- */

export const ERROR_TITLE = 'Không tải được hình 3D';
export const ERROR_BODY = 'Thiết bị hoặc kết nối mạng của bạn chưa hiển thị được phần này. Hãy kiểm tra kết nối rồi mở lại sau.';
export const error3d = (page: Page) => page.locator('[data-scene3d="error"]');
/** The 3D error screen with its exact content (skeleton, title, body, "Về trang chủ", no "Thử lại"). */
export async function expectError3d(page: Page, timeout = 10_000) {
  const err = error3d(page);
  await expect(err).toBeVisible({ timeout });
  await expect(err.getByRole('heading', { name: ERROR_TITLE })).toBeVisible();
  await expect(err.getByText(ERROR_BODY)).toBeVisible();
  await expect(err.getByRole('button', { name: 'Về trang chủ' })).toBeVisible();
  await expect(err.locator('[class*="skeleton"]').first()).toBeAttached();
  await expect(page.getByRole('button', { name: 'Thử lại' })).toHaveCount(0);
}
/** Records every POST /api/client-events body of the page. */
export function clientEvents(page: Page): any[] {
  const out: any[] = [];
  page.on('request', (r) => {
    if (r.method() === 'POST' && r.url().includes('/api/client-events')) out.push({ t: Date.now(), body: r.postDataJSON() });
  });
  return out;
}
/**
 * Aborts the first `n` loads of a lazily imported chunk (`city-scene`, `preview-scene`; Infinity = all), across page
 * reloads of the same tab; returns the timeline of loads (t = ms since the call, blocked or not).
 */
export async function blockChunk(page: Page, name: string, n: number) {
  const loads: { t: number; blocked: boolean; url: string }[] = [];
  const t0 = Date.now();
  await page.route((url) => new RegExp(`/assets/${name}-[^/]*[.]js$`).test(url.pathname), async (r) => {
    const blocked = loads.length < n;
    loads.push({ t: Date.now() - t0, blocked, url: r.request().url() });
    if (blocked) await r.abort();
    else await r.continue();
  });
  return loads;
}
/**
 * Document loads (page loads and reloads) of the page — `domcontentloaded`, because `framenavigated` also fires for the
 * SPA's history.pushState route changes.
 */
export function navigations(page: Page): number[] {
  const out: number[] = [];
  page.on('domcontentloaded', () => out.push(Date.now()));
  return out;
}
/** Keeps the WEBGL_lose_context extension of the canvas `sel` on window.__qaLose and loses the context. */
export async function loseContext(page: Page, sel: string) {
  await page.evaluate((s) => {
    const c = document.querySelector(s) as HTMLCanvasElement | null;
    if (!c) throw new Error(`no canvas ${s}`);
    const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext | null;
    const ext = gl?.getExtension('WEBGL_lose_context');
    if (!ext) throw new Error('no WEBGL_lose_context');
    (window as any).__qaLose = ext;
    ext.loseContext();
  }, sel);
}
export async function restoreContext(page: Page) {
  await page.evaluate(() => (window as any).__qaLose.restoreContext());
}
export const MAP_CANVAS = '.village-map__canvas canvas';
/** canvas.width / canvas.clientWidth of the map (the render scale of V26-99). */
export async function renderScale(page: Page): Promise<number> {
  return page.evaluate((s) => {
    const c = document.querySelector(s) as HTMLCanvasElement | null;
    return c && c.clientWidth ? Math.round((c.width / c.clientWidth) * 100) / 100 : 0;
  }, MAP_CANVAS);
}
/** Distinct colours (4-bit buckets) in a 120 × 120 screenshot patch around (x, y): a drawn 3D map shows many, a lost canvas few. */
export async function paintedColours(page: Page, x: number, y: number): Promise<number> {
  const png = await page.screenshot({ clip: { x: x - 60, y: y - 60, width: 120, height: 120 } });
  return page.evaluate(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const g = c.getContext('2d')!;
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    const set = new Set<number>();
    for (let i = 0; i < d.length; i += 4) set.add(((d[i]! >> 4) << 8) | ((d[i + 1]! >> 4) << 4) | (d[i + 2]! >> 4));
    return set.size;
  }, `data:image/png;base64,${png.toString('base64')}`);
}

/* ---------- V26-105: "Đến Cửa hàng" of 011 "Nhân vật của tôi" opens S26 and walks to the Store (REQ-17, REQ-18) ---------- */

export const WARDROBE = '/hv/ho-so?hop=nhan-vat';
export const wardrobe = (page: Page) => page.getByRole('dialog', { name: 'Nhân vật của tôi' });
/** The "Đến Cửa hàng" button of the dialog's button row (not the one of "Trang bị của tôi"). */
export const wardrobeStoreButton = (page: Page) =>
  wardrobe(page).locator('.fg-modal__actions').getByRole('button', { name: 'Đến Cửa hàng', exact: true });

/** test-cases.md TC-117 "Như TC-117": a new HV with a saved figure, 020's rules accepted, 023's daily box seen. */
export async function storeWalkHv(browser: Browser, o: HvOptions = {}, quiet = true) {
  const hv = await newHv(browser, o);
  await api(hv.page, 'PUT', '/api/me/figure', STARTER_FIGURES.female);
  if (quiet) await quietMap(hv.page);
  return hv;
}

export interface WalkSample {
  t: number;
  url: string;
  /** Text of S26's page loading screen ('' when none). */
  loading: string;
  dialogs: string[];
  guideExpanded: string | null;
  v: any;
}
/**
 * Records, inside the page (the SPA never reloads between S10 and S26), every 50 ms: the address, the page loading screen
 * of S26, the open dialogs, the "Chỉ đường" button's aria-expanded and the [data-village] fields REQ-17 / REQ-18 read.
 */
export async function startRecorder(page: Page) {
  await page.evaluate(() => {
    const w = window as any;
    if (w.__qaRecTimer) clearInterval(w.__qaRecTimer);
    w.__qaRec = [];
    const t0 = performance.now();
    let last = '';
    let lastV: any = null;
    w.__qaRecTimer = setInterval(() => {
      const el = document.querySelector('[data-village]');
      const raw = el?.getAttribute('data-village') ?? '';
      if (raw !== last) {
        last = raw;
        try {
          const v = raw ? JSON.parse(raw) : null;
          lastV = v && {
            scene: v.scene, zoom: v.zoom, target: v.target, player: v.player, goal: v.goal ?? null, highlight: v.highlight ?? null,
            follow: v.follow, path: v.path ?? null, guide: v.guide ?? null, pending: v.pending ?? null,
            door: v.doors?.store ?? null, spawn: v.spawn ?? null, hasDoors: !!v.doors,
          };
        } catch { lastV = null; }
      }
      if (!el) lastV = null;
      w.__qaRec.push({
        t: Math.round(performance.now() - t0),
        url: location.pathname + location.search,
        loading: (document.querySelector('.village-loading[data-loading="page"]')?.textContent ?? '').trim().slice(0, 60),
        dialogs: [...document.querySelectorAll('[role="dialog"], [role="alertdialog"], dialog[open]')].map((d) =>
          (d.getAttribute('aria-label') ?? (d.getAttribute('aria-labelledby') ?? '').split(' ').map((id) => document.getElementById(id)?.textContent ?? '').join(' ')).trim() || '?',
        ),
        guideExpanded: document.querySelector('.village-zoom__guide')?.getAttribute('aria-expanded') ?? null,
        v: lastV,
      });
    }, 50);
  });
}
export async function recorded(page: Page): Promise<WalkSample[]> {
  return page.evaluate(() => (window as any).__qaRec ?? []);
}
export async function recorderNow(page: Page): Promise<number> {
  return page.evaluate(() => (window as any).__qaRec?.at(-1)?.t ?? 0);
}
/** Every address the tab shows (pushState included). */
export function addresses(page: Page): string[] {
  const out: string[] = [];
  page.on('framenavigated', (f) => {
    if (f === page.mainFrame()) out.push(new URL(f.url()).pathname + new URL(f.url()).search);
  });
  return out;
}
/** Step 1 of REQ-17 cases: open the dialog, start recording, choose "Đến Cửa hàng" of its button row. */
export async function chooseToStore(page: Page) {
  await page.goto(WARDROBE);
  await expect(wardrobe(page)).toBeVisible({ timeout: 20_000 });
  await startRecorder(page);
  const btn = wardrobeStoreButton(page);
  await btn.click();
  // the pointer away from the map (hovering a building highlights it too) — test-cases.md TC-118
  await page.mouse.move(1, 1);
}
/** Waits until S26's page loading screen is gone and the 3D map reports its scene. */
export async function waitMapShown(page: Page, timeout = 30_000) {
  await expect(page).toHaveURL(/\/giai-tri$/, { timeout: 10_000 });
  await expect.poll(async () => (await village(page).catch(() => ({}))).scene, { timeout }).toMatch(/^(3d|still)$/);
  await expect(page.locator('.village-loading[data-loading="page"]')).toHaveCount(0, { timeout });
}
/** Waits for the chibi to arrive (goal gone, not walking) after a walk. */
export async function waitArrived(page: Page, timeout = 60_000) {
  await expect.poll(async () => { const v = await village(page); return v.goal !== null || v.player?.walking; }, { timeout: 10_000 }).toBe(true);
  await expect.poll(async () => { const v = await village(page); return v.goal === null && !v.player?.walking; }, { timeout }).toBe(true);
}
/** Whether a ground point is within `d` map metres of (x, z). */
export const near = (p: { x: number; z: number } | null | undefined, x: number, z: number, d = 0.3) => !!p && Math.hypot(p.x - x, p.z - z) <= d;
