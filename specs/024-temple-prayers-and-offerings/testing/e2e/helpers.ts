/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API / data-attribute JSON */
// Shared steps of the 024 QA scripts (S26 temple building, S32 "Chùa", T29 "Lời cầu nguyện"), set up as test-cases.md
// "Dữ liệu và tài khoản dùng chung" says. Not a test file. House style of specs/022-*/testing/e2e/helpers.ts.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { type Browser, type BrowserContext, type Page, chromium, expect } from '@playwright/test';

export const ORIGIN = `http://127.0.0.1:${process.env['SAT_QA_PORT'] ?? 4173}`;
export const DESKTOP = { width: 1280, height: 800 };
export const HD = { width: 1280, height: 720 };
export const PHONE = { width: 390, height: 844 };

export const MAP = '/giai-tri';
export const TEMPLE = '/giai-tri/chua';
export const PRAYERS = '/gv/kho-tu-hoc/loi-cau-nguyen';

/** Geometry of S32 (packages/shared/src/temple.ts, apps/web/src/features/temple/temple-art.ts) — read-only copy. */
export const HALL_X = 40;
export const COURT = { x0: -9, x1: 9, z0: -7, z1: 7 };
export const HALL = { x0: HALL_X - 9, x1: HALL_X + 9, z0: -7, z1: 7 };
export const POINTS = {
  gate: { x: 0, z: 4.5 },
  hallOut: { x: 0, z: -2.7 },
  hallIn: { x: HALL_X, z: 6.0 },
  censer: { x: 0, z: 1.2 },
  buddha: { x: HALL_X, z: -5.6 },
  altar: { x: HALL_X, z: -4.0 },
  meritBox: { x: HALL_X, z: -3.05 },
};
export const HALL_COLUMNS = [
  { x: HALL_X - 6.6, z: -3.2 },
  { x: HALL_X + 6.6, z: -3.2 },
  { x: HALL_X - 6.6, z: 3.6 },
  { x: HALL_X + 6.6, z: 3.6 },
];
/** 24 cushions, id = row × 6 + column, front row first (z −1.4, 0.2, 1.8, 3.4). */
export const CUSHIONS = Array.from({ length: 24 }, (_, id) => ({
  id,
  x: HALL_X + ((id % 6) - 2.5) * 1.5,
  z: -1.4 + Math.floor(id / 6) * 1.6,
}));
const ELEVATION = (54 * Math.PI) / 180;
const HEAD = 2.32 * 0.72;
const HALL_WALL_H = 6.4;
const COURT_BACK_H = 6.9;

export const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
export const reqId = () => crypto.randomUUID();

/** Screenshot evidence: into QA_SHOTS (the QA agent's run folder) or the replay run folder. */
export function shotDir(): string | undefined {
  return process.env.QA_SHOTS ?? (process.env.SAT_MODULE_RUN_DIR && join(process.env.SAT_MODULE_RUN_DIR, 'screenshots'));
}
export async function evidence(page: Page, tc: string, n: number | string = 1, clip?: { x: number; y: number; width: number; height: number }): Promise<void> {
  const dir = shotDir();
  if (!dir) return;
  mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: join(dir, `${tc}-${n}.png`), clip });
}

/**
 * Visual expectations of a test case that only a look at the screenshots can settle (3D canvas). The QA agent records here
 * what it saw in the screenshots of its run (true = seen as the test case expects); the replay re-takes the same
 * screenshots and keeps the verdict, so a "false" stays red until a QA run re-judges the new pictures.
 */
export function judged(tc: string, seen: Record<string, boolean>) {
  for (const [what, ok] of Object.entries(seen)) expect.soft(ok, `${tc} (screenshots): ${what}`).toBe(true);
}

/* ---------- raw API ---------- */

export async function call(page: Page, method: string, path: string, data?: unknown) {
  const res = await page.request.fetch(path, {
    method,
    data: data === undefined ? undefined : data,
    headers: { Origin: ORIGIN },
  });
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
/**
 * The pages run in a Chromium on the machine's GPU (ANGLE / D3D11) like a real device: the default headless Chromium draws
 * WebGL with SwiftShader at a few fps, so S26 / S32 would fall back to their still modes and walks could not be observed.
 */
async function deviceBrowser(fallback: Browser): Promise<Browser> {
  if (process.env.QA_SWIFTSHADER) return fallback;
  gpu ??= await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  return gpu;
}

export interface HvOptions {
  viewport?: { width: number; height: number };
  /** Bản 2D: WebGL disabled by an init script. */
  noWebGL?: boolean;
  reducedMotion?: boolean;
  deviceScaleFactor?: number;
}

export async function newPage(browser: Browser, o: HvOptions = {}) {
  const ctx = await (await deviceBrowser(browser)).newContext({
    viewport: o.viewport ?? PHONE,
    baseURL: ORIGIN,
    deviceScaleFactor: o.deviceScaleFactor,
    reducedMotion: o.reducedMotion ? 'reduce' : 'no-preference',
  });
  opened.push(ctx);
  if (o.noWebGL)
    await ctx.addInitScript(() => {
      delete (window as any).WebGLRenderingContext;
      delete (window as any).WebGL2RenderingContext;
      const orig = HTMLCanvasElement.prototype.getContext;
      (HTMLCanvasElement.prototype as any).getContext = function (this: HTMLCanvasElement, kind: string, ...rest: any[]) {
        if (String(kind).startsWith('webgl') || kind === 'experimental-webgl') return null;
        return (orig as any).call(this, kind, ...rest);
      };
    });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') console.log('[console.error]', m.text());
  });
  return { ctx, page };
}

/** Seeded HV (hv1 … hv3) signed in through the real login. */
export async function seedHv(browser: Browser, n: 1 | 2 | 3, o: HvOptions = {}) {
  const { ctx, page } = await newPage(browser, o);
  await api(page, 'POST', '/api/auth/login', { email: `hv${n}@sat.dev`, password: 'HocVien2026' });
  return { ctx, page };
}

/** The seeded GV (Cô Lan) through the dev session. */
export async function gv(browser: Browser, o: HvOptions = {}) {
  const { ctx, page } = await newPage(browser, { viewport: DESKTOP, ...o });
  await api(page, 'POST', '/api/dev/session', { role: 'GV' }, 201);
  return { ctx, page };
}

/** A brand-new activated HV of the seeded workspace (no class, clean data). */
export async function newHv(browser: Browser, o: HvOptions = {}) {
  const g = await newPage(browser, { viewport: DESKTOP });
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

/* ---------- S26 ---------- */

/** Opens S26 and closes 020's rules box / 023's daily box like a user. */
export async function openMap(page: Page) {
  await page.goto(MAP);
  await dismissMapBoxes(page);
}
export async function dismissMapBoxes(page: Page) {
  const ok = page.getByRole('button', { name: 'Tôi đã hiểu' });
  await ok.waitFor({ timeout: 6000 }).then(() => ok.click()).catch(() => undefined);
  const later = page.getByRole('button', { name: 'Để sau' });
  await later.waitFor({ timeout: 2500 }).catch(() => undefined);
  if (await later.isVisible().catch(() => false)) await later.click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
}
/** Waits until the chibi on S26 has started and then finished a walk. */
export async function waitWalk(page: Page, timeout = 40_000) {
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 10_000 }).toBe(true);
  await expect.poll(async () => (await village(page)).player.walking, { timeout }).toBe(false);
}
/** "Chỉ đường" → row `name`. */
export async function guideTo(page: Page, name: string) {
  await page.getByRole('button', { name: 'Chỉ đường' }).click();
  await page.getByRole('menuitem', { name }).click();
}
/** Drags the S26 map (every drag ≥ 40 px, never a tap) until screen point `at()` sits at the window's middle. */
export async function dragMapTo(page: Page, at: () => Promise<[number, number]>) {
  const vp = page.viewportSize()!;
  for (let k = 0; k < 6; k++) {
    const [x, y] = await at();
    const dx = Math.max(-vp.width * 0.4, Math.min(vp.width * 0.4, vp.width / 2 - x));
    const dy = Math.max(-vp.height * 0.4, Math.min(vp.height * 0.4, vp.height / 2 - y));
    if (Math.abs(dx) < 40 && Math.abs(dy) < 40) return;
    const sx = vp.width / 2 - dx / 2;
    const sy = vp.height / 2 - dy / 2;
    await page.mouse.move(sx, sy);
    await page.mouse.down();
    for (let s = 1; s <= 10; s++) await page.mouse.move(sx + (dx * s) / 10, sy + (dy * s) / 10);
    await page.mouse.up();
    await page.waitForTimeout(800);
  }
}
/** The temple's item of the equivalent list (its floating name). */
export const templeItem = (page: Page) => page.locator('.village-label[data-item="temple"]');
export async function village(page: Page): Promise<any> {
  const raw = await page.locator('[data-village]').first().getAttribute('data-village');
  return JSON.parse(raw ?? '{}');
}

/* ---------- S32 ---------- */

export interface TempleState {
  view: string | null;
  area: string | null;
  you: { x: number; z: number; pose: string } | null;
}
export async function temple(page: Page): Promise<TempleState> {
  return page.evaluate(() => {
    const s = document.querySelector<HTMLElement>('[data-screen="S32"]');
    const h = document.querySelector<HTMLElement>('.temple-stage__host');
    const y = h?.getAttribute('data-you')?.split(',');
    return {
      view: s?.getAttribute('data-view') ?? null,
      area: h?.getAttribute('data-area') ?? s?.getAttribute('data-area') ?? null,
      you: y ? { x: Number(y[0]), z: Number(y[1]), pose: y[2] ?? '' } : null,
    };
  });
}
/** Opens S32 by its link and waits until the 3D scene reports the HV's chibi. */
export async function openTemple(page: Page) {
  await page.goto(TEMPLE);
  await expect(page.locator('[data-screen="S32"]')).toBeVisible();
  await expect.poll(async () => (await temple(page)).you, { timeout: 30_000 }).not.toBeNull();
}
export async function waitYou(page: Page, ok: (s: TempleState) => boolean, timeout = 30_000) {
  await expect.poll(async () => ok(await temple(page)), { timeout }).toBe(true);
  return temple(page);
}
export const near = (a: { x: number; z: number } | null, b: { x: number; z: number }, d = 0.5) =>
  !!a && Math.hypot(a.x - b.x, a.z - b.z) <= d;

/** Screen point (page px) of a floor point of the shown area, by the scene's camera rule (temple-scene.ts desired()). */
export async function toScreen(page: Page, p: { x: number; z: number }, y = 0) {
  const st = await temple(page);
  const host = (await page.locator('.temple-stage__host').boundingBox())!;
  const width = host.width;
  const height = host.height;
  const sinE = Math.sin(ELEVATION);
  const cosE = Math.cos(ELEVATION);
  const hall = st.area === 'hall';
  const box = hall ? HALL : COURT;
  const wallH = hall ? HALL_WALL_H : COURT_BACK_H;
  const x0 = box.x0 - 0.3;
  const x1 = box.x1 + 0.3;
  const top = box.z0 * sinE - wallH * cosE - 0.2;
  const bottom = box.z1 * sinE + 0.5;
  const fit = Math.min(width / (x1 - x0), height / (bottom - top));
  const s = width < 1024 ? Math.max(fit, 40) : fit;
  const axis = (want: number, lo: number, hi: number, half: number) =>
    hi - lo <= half * 2 ? (lo + hi) / 2 : Math.min(Math.max(want, lo + half), hi - half);
  const you = st.you ?? { x: 0, z: 0 };
  const yy = you.z * sinE - (HEAD * cosE) / 2;
  const lookX = axis(you.x, x0, x1, width / s / 2);
  const lookZ = axis(yy, top, bottom, height / s / 2) / sinE;
  return {
    x: host.x + width / 2 + (p.x - lookX) * s,
    y: host.y + height / 2 + ((p.z - lookZ) * sinE - y * cosE) * s,
    scale: s,
  };
}
/** Taps (clicks without dragging) a floor point of the shown area. */
export async function tapWorld(page: Page, p: { x: number; z: number }) {
  const q = await toScreen(page, p);
  await page.mouse.click(q.x, q.y);
  return q;
}
/** "Vào chánh điện" and wait until the chibi stands inside the hall's door. */
export async function enterHall(page: Page) {
  await page.getByRole('button', { name: 'Vào chánh điện' }).click();
  await waitYou(page, (s) => s.area === 'hall' && near(s.you, POINTS.hallIn, 0.6), 40_000);
  await expect(page.locator('.temple-bar__area')).toHaveText('Chánh điện');
  await page.waitForTimeout(600);
}
/** Taps cushion `id` and waits until the chibi kneels on it. */
export async function sitOn(page: Page, id: number) {
  const c = CUSHIONS[id]!;
  await tapWorld(page, c);
  await waitYou(page, (s) => s.you?.pose === 'kneel' && near(s.you, c, 0.15), 30_000);
  await expect(page.getByRole('button', { name: 'Đứng dậy' })).toBeVisible();
  await page.waitForTimeout(400);
}
export async function panelButtons(page: Page): Promise<string[]> {
  return (await page.locator('.temple-panel__buttons button').allInnerTexts()).map((t) => t.trim());
}
export async function panelLine(page: Page): Promise<string | null> {
  const l = page.locator('.temple-panel__line');
  return (await l.count()) ? (await l.innerText()).trim() : null;
}

/* ---------- S32 dimming (AC-4.3, AC-4.4) ---------- */

/** Records the veil's opacity (the dimming) every animation frame from now on. */
export async function watchVeil(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as { __veil: { t: number; o: number }[] };
    w.__veil = [];
    const v = document.querySelector<HTMLElement>('.temple-veil');
    const step = () => {
      if (v) w.__veil.push({ t: performance.now(), o: Number(getComputedStyle(v).opacity) });
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
/** Longest stretch (ms) in which the scene was dimmed at all. */
export async function veilSpan(page: Page) {
  return page.evaluate(() => {
    const s = (window as unknown as { __veil: { t: number; o: number }[] }).__veil;
    let best = 0;
    let from: number | null = null;
    let max = 0;
    for (const f of s) {
      max = Math.max(max, f.o);
      if (f.o > 0.01 && from === null) from = f.t;
      if (f.o <= 0.01 && from !== null) {
        best = Math.max(best, f.t - from);
        from = null;
      }
    }
    return { span: best, max, open: from !== null };
  });
}

/** Is screen point q on the visible part of the stage (not under the top bar or the bottom panel)? */
export async function onStage(page: Page, q: { x: number; y: number }, margin = 12) {
  const h = (await page.locator('.temple-stage__host').boundingBox())!;
  const pb = await page.locator('.temple-panel').boundingBox();
  const bottom = Math.min(h.y + h.height, pb ? pb.y : Infinity);
  return q.x >= h.x + margin && q.x <= h.x + h.width - margin && q.y >= h.y + margin && q.y <= bottom - margin;
}
/** Waits until the chibi has stood still for ~0.6 s. */
export async function waitStill(page: Page, timeout = 20_000) {
  const t0 = Date.now();
  let last = '';
  let same = 0;
  while (Date.now() - t0 < timeout) {
    const s = await temple(page);
    const k = `${s.area}:${s.you?.x},${s.you?.z},${s.you?.pose}`;
    same = k === last ? same + 1 : 0;
    last = k;
    if (same >= 3 && s.you?.pose !== 'run') return s;
    await page.waitForTimeout(200);
  }
  return temple(page);
}
/** Walks like a user: taps only points shown on the stage (a nearer point on the way when `p` is off screen). */
export async function walkTo(page: Page, p: { x: number; z: number }, d = 0.6) {
  for (let i = 0; i < 8; i++) {
    const you = (await temple(page)).you!;
    if (near(you, p, d)) return;
    let tapped = false;
    for (const f of [1, 0.8, 0.6, 0.45, 0.3, 0.2]) {
      const c = { x: you.x + (p.x - you.x) * f, z: you.z + (p.z - you.z) * f };
      const q = await toScreen(page, c);
      if (await onStage(page, q)) {
        await page.mouse.click(q.x, q.y);
        tapped = true;
        break;
      }
    }
    if (!tapped) throw new Error(`no point towards ${JSON.stringify(p)} is on the stage`);
    await page.waitForTimeout(300);
    await waitStill(page);
  }
  expect(near((await temple(page)).you, p, d), `reached ${JSON.stringify(p)}`).toBe(true);
}

/** Number of pixels (of the decoded pictures) whose colour differs by more than `tol` in any channel. */
export async function pixelDiff(page: Page, a: Buffer, b: Buffer, tol = 24): Promise<{ diff: number; total: number }> {
  return page.evaluate(
    async ([da, db, t]) => {
      const load = async (src: string) => {
        const img = new Image();
        img.src = src;
        await img.decode();
        const c = document.createElement('canvas');
        c.width = img.width;
        c.height = img.height;
        const g = c.getContext('2d')!;
        g.drawImage(img, 0, 0);
        return g.getImageData(0, 0, c.width, c.height).data;
      };
      const pa = await load(da as string);
      const pb = await load(db as string);
      let diff = 0;
      for (let i = 0; i < pa.length; i += 4)
        if (Math.abs(pa[i]! - pb[i]!) > (t as number) || Math.abs(pa[i + 1]! - pb[i + 1]!) > (t as number) || Math.abs(pa[i + 2]! - pb[i + 2]!) > (t as number)) diff++;
      return { diff, total: pa.length / 4 };
    },
    [`data:image/png;base64,${a.toString('base64')}`, `data:image/png;base64,${b.toString('base64')}`, tol] as const,
  );
}

/* ---------- part 2 (TC-036 … TC-071): prayers, offerings, the hall's cushions ---------- */

/** A fresh HV kneeling on cushion `cushion` of the hall (balance set first when given). */
export async function kneelingHv(browser: Browser, o: HvOptions & { balance?: number; cushion?: number } = {}) {
  const hv = await newHv(browser, { viewport: HD, ...o });
  if (o.balance !== undefined) await setBalance(hv.page, o.balance);
  await openTemple(hv.page);
  await enterHall(hv.page);
  await sitOn(hv.page, o.cushion ?? 9);
  return hv;
}
/** Removes the dev bots of the signed-in HV's workspace (they would sit on cushions of later cases). */
export async function clearBots(page: Page) {
  await call(page, 'DELETE', '/api/dev/temple/bots');
}
export const prayerBox = (page: Page) => page.getByRole('dialog', { name: 'Cầu nguyện' });
export const prayerField = (page: Page) => page.getByRole('textbox', { name: 'Lời cầu nguyện của bạn' });
export const offerBox = (page: Page) => page.getByRole('dialog', { name: 'Cúng dường' });
export const panelMessage = (page: Page) => page.locator('.temple-panel__message');
/** "Cầu nguyện" from the bottom panel. */
export async function openPrayer(page: Page) {
  await page.getByRole('button', { name: 'Cầu nguyện', exact: true }).click();
  await expect(prayerBox(page)).toBeVisible();
}
/** "Cúng dường" from the bottom panel. */
export async function openOffering(page: Page) {
  await page.locator('.temple-panel__buttons').getByRole('button', { name: 'Cúng dường', exact: true }).click();
  await expect(offerBox(page)).toBeVisible();
}
/** A prayer sent through the API as the page's HV. */
export async function prayApi(page: Page, text: string, requestId = reqId()) {
  return call(page, 'POST', '/api/temple/prayers', { requestId, text });
}
export async function offerApi(page: Page, amount: number, requestId = reqId()) {
  return call(page, 'POST', '/api/temple/offerings', { requestId, amount });
}
export async function myPrayers(page: Page): Promise<{ id: string; at: string; text: string }[]> {
  const out: { id: string; at: string; text: string }[] = [];
  let before: string | null = null;
  for (let i = 0; i < 20; i++) {
    const r: any = await api(page, 'GET', `/api/temple/prayers${before ? `?before=${encodeURIComponent(before)}` : ''}`);
    out.push(...r.items);
    before = r.nextCursor;
    if (!before) break;
  }
  return out;
}
export async function txs(page: Page): Promise<any[]> {
  return (await api(page, 'GET', '/api/game/transactions')).items;
}
/** Milliseconds from the server's "now" to `hh:mm:ss` of the next Vietnam day. */
export async function msToNextVnDay(page: Page, seconds = 5) {
  const t = await api(page, 'GET', '/api/temple');
  const now = Date.parse(t.now);
  const vn = now + 7 * 3600_000;
  const nextMidnightVn = Math.floor(vn / 86_400_000) * 86_400_000 + 86_400_000;
  return nextMidnightVn - vn + seconds * 1000;
}
/** A box (page px) around the HV's chibi on the stage. */
export async function chibiClip(page: Page) {
  const you = (await temple(page)).you!;
  const q = await toScreen(page, you, 0.6);
  const r = q.scale * 1.6;
  return { x: Math.max(0, q.x - r), y: Math.max(0, q.y - r * 1.4), width: r * 2, height: r * 2.2 };
}
/**
 * Pictures of the HV's chibi for `ms` after an action, compared with the last one (the chibi at rest again): the largest
 * pixel change — a bow changes far more than the idle breathing (≤ 146 of 44 000 pixels in TC-029). `ref` (before the
 * action) against the last picture tells whether the view itself moved.
 */
export async function chibiMotion(page: Page, tc: string, ref: Buffer, clip: { x: number; y: number; width: number; height: number }, ms = 3000) {
  const frames: Buffer[] = [];
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    frames.push(await page.screenshot({ clip }));
    await page.waitForTimeout(80);
  }
  await page.waitForTimeout(600);
  const rest = await page.screenshot({ clip });
  let max = 0;
  let at = 0;
  let total = 1;
  for (let i = 0; i < frames.length; i++) {
    const d = await pixelDiff(page, frames[i]!, rest);
    total = d.total;
    if (d.diff > max) {
      max = d.diff;
      at = i;
    }
  }
  const dir = shotDir();
  if (dir) {
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, `${tc}-bow-peak.png`), frames[at]!);
    writeFileSync(join(dir, `${tc}-bow-rest.png`), rest);
  }
  const view = await pixelDiff(page, ref, rest);
  return { max, total, frames: frames.length, peakAt: at, viewMoved: view.diff };
}

/* ---------- part 3 (TC-072 … TC-111): the shared hall, T29, privacy, 2D / keyboard / motion ---------- */

/** A brand-new GV with an empty workspace of their own (001 sign-up), signed in on a desktop page. */
export async function newWorkspace(browser: Browser, o: HvOptions = {}) {
  const { ctx, page } = await newPage(browser, { viewport: DESKTOP, ...o });
  await call(page, 'DELETE', '/api/dev/throttles');
  const email = `gvqa+${uid()}@sat.dev`;
  const s = await api<{ workspace: { id: string } }>(page, 'POST', '/api/auth/register', {
    displayName: 'Cô Bình',
    email,
    password: 'Binh2026x',
    passwordConfirm: 'Binh2026x',
  });
  return { ctx, page, workspaceId: s.workspace.id, email };
}
/** A new activated HV named `name` in the workspace of the GV signed in on `gvPage`, signed in on a page of its own. */
export async function hvOf(browser: Browser, gvPage: Page, name: string, o: HvOptions = {}) {
  const s = await api<{ id: string }>(gvPage, 'POST', '/api/students', { displayName: name, email: `hv+${uid()}@sat.dev` });
  await api(gvPage, 'POST', `/api/students/${s.id}/activate`);
  const { ctx, page } = await newPage(browser, o);
  await api(page, 'POST', '/api/dev/session', { role: 'HV', userId: s.id }, 201);
  return { ctx, page, id: s.id, name };
}
/** Records (Date.now) every change of the other HVs' floating names on S32: text, visibility, position. */
export async function watchNames(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as { __names: { t: number; name: string; vis: boolean; tr: string }[] };
    w.__names = [];
    const last = new Map<string, string>();
    const step = () => {
      for (const el of document.querySelectorAll<HTMLElement>('.temple-name')) {
        const name = el.textContent ?? '';
        const vis = getComputedStyle(el).visibility === 'visible';
        const tr = el.style.transform;
        const k = `${vis}|${tr}`;
        if (last.get(name) !== k) {
          last.set(name, k);
          w.__names.push({ t: Date.now(), name, vis, tr });
        }
      }
      for (const n of [...last.keys()])
        if (![...document.querySelectorAll('.temple-name')].some((e) => e.textContent === n) && last.get(n) !== 'gone') {
          last.set(n, 'gone');
          w.__names.push({ t: Date.now(), name: n, vis: false, tr: 'gone' });
        }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
export async function nameLog(page: Page): Promise<{ t: number; name: string; vis: boolean; tr: string }[]> {
  return page.evaluate(() => (window as unknown as { __names: { t: number; name: string; vis: boolean; tr: string }[] }).__names ?? []);
}
/** The other HV `name` as drawn on this S32: its floating name is shown (it is only shown for a drawn chibi of the same area). */
export async function seesName(page: Page, name: string): Promise<boolean> {
  return page.evaluate((n) => [...document.querySelectorAll<HTMLElement>('.temple-name')].some((e) => e.textContent === n && getComputedStyle(e).visibility === 'visible'), name);
}
/** T11 "Danh sách học viên": a row action of the GV (e.g. "Khóa tài khoản", "Xóa") confirmed with `confirmLabel`. */
export async function studentAction(gvPage: Page, name: string, label: string, confirmLabel: string) {
  await gvPage.goto('/gv/hoc-vien');
  await gvPage.getByRole('searchbox', { name: 'Tìm học viên' }).or(gvPage.getByRole('textbox', { name: 'Tìm học viên' })).fill(name);
  const btn = gvPage.getByRole('button', { name: `${label} ${name}`, exact: true });
  await btn.click();
  await gvPage.getByRole('alertdialog').or(gvPage.getByRole('dialog')).getByRole('button', { name: confirmLabel, exact: true }).click();
}
/** T29's table rows as the GV sees them. */
export async function prayerRows(gvPage: Page) {
  return gvPage.locator('.prayers-table tbody tr').evaluateAll((trs) =>
    trs.map((tr) => {
      const td = [...tr.querySelectorAll('td')];
      return {
        time: td[0]?.textContent?.trim() ?? '',
        student: td[1]?.textContent?.trim() ?? '',
        text: td[2]?.querySelector('.prayers-text')?.textContent ?? '',
        status: td[3]?.querySelector('.prayers-chip')?.textContent?.trim() ?? '',
        unreadStyle: tr.classList.contains('prayers-row--unread'),
      };
    }),
  );
}
/** "dd/MM/yyyy HH:mm" in Vietnam time. */
export const vnStampOf = (iso: string) => {
  const d = new Date(Date.parse(iso) + 7 * 3600_000).toISOString();
  return `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)} ${d.slice(11, 16)}`;
};
/** "dd/MM/yyyy" of the server's Vietnam day + `offset` days. */
export async function vnDate(page: Page, offset = 0) {
  const t = await api(page, 'GET', '/api/session');
  void t;
  const now = Date.now() + offset * 86_400_000 + 7 * 3600_000;
  const d = new Date(now).toISOString();
  return `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}`;
}
