/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API / data-attribute JSON */
// Shared steps of the 021 QA scripts (S28 "Cửa hàng số may mắn"), set up as test-cases.md "Dữ liệu và tài khoản dùng chung"
// says. Not a test file. Self-contained and port-aware (SAT_QA_PORT), after specs/023-*/testing/e2e/helpers.ts and
// specs/019-*/testing/e2e/helpers.ts.
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { type Browser, type BrowserContext, type Page, chromium, expect } from '@playwright/test';

export const PORT = Number(process.env['SAT_QA_PORT'] ?? 4173);
export const ORIGIN = `http://127.0.0.1:${PORT}`;
export const DESKTOP = { width: 1280, height: 800 };
export const HD = { width: 1280, height: 720 };
export const PHONE = { width: 390, height: 844 };
export const SMALL = { width: 360, height: 640 };
export const FULL = { width: 1920, height: 1080 };

export const MAP = '/giai-tri';
export const S28 = '/giai-tri/so-may-man';
export const NOT_FOUND_TEXT = 'Không tìm thấy nội dung bạn yêu cầu.';

export const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
export const reqId = () => crypto.randomUUID();

const HERE = dirname(fileURLToPath(import.meta.url));
export const SPEC = join(HERE, '..', '..', 'spec.md');

/** The 100 rows of spec §7 "100 số may mắn" (the oracle of AC-3.1 / AC-3.2): n → [hanzi, pinyin]. */
export function specNumbers(): Map<number, [string, string]> {
  const text = readFileSync(SPEC, 'utf8');
  const out = new Map<number, [string, string]>();
  for (const line of text.split('\n')) {
    const m = line.match(/^\s*\|\s*(0|10|20|30|40|50|60|70|80|90)\s*\|(.+)\|\s*$/);
    if (!m) continue;
    const base = Number(m[1]);
    const cells = m[2]!.split('|').map((c) => c.trim());
    if (cells.length !== 10) continue;
    cells.forEach((c, i) => {
      const [han, py] = c.split(/\s+/);
      out.set(base + i + 1, [han!, py!]);
    });
  }
  return out;
}
/** The 5 lines of spec §7 "Cách chơi". */
export function specRules(): string[] {
  const text = readFileSync(SPEC, 'utf8');
  const i = text.indexOf('Bảng "Cách chơi"');
  const lines = text.slice(i).split('\n');
  const out: string[] = [];
  for (const l of lines) {
    const m = l.match(/^\s*\|\s*([1-5])\s*\|\s*(.+?)\s*\|\s*$/);
    if (m) out.push(m[2]!);
    if (out.length === 5) break;
  }
  return out;
}

/** Screenshot evidence: into QA_SHOTS (the QA agent's run folder) or the replay run folder. */
export function shotDir(): string | undefined {
  return process.env.QA_SHOTS ?? (process.env.SAT_MODULE_RUN_DIR && join(process.env.SAT_MODULE_RUN_DIR, 'screenshots'));
}
export async function evidence(page: Page, tc: string, n: number | string = 1, fullPage = false): Promise<void> {
  const dir = shotDir();
  if (!dir) return;
  mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: join(dir, `${tc}-${n}.png`), fullPage });
}
/** Visual expectations settled by the QA agent looking at the screenshots (3D canvas); the replay keeps the verdict. */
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
const extra: Array<() => Promise<void>> = [];
export async function closeOpened() {
  for (const c of opened.splice(0)) await c.close().catch(() => undefined);
  for (const c of extra.splice(0)) await c().catch(() => undefined);
  if (gpu) await gpu.close().catch(() => undefined);
  gpu = null;
}
/** Chromium on the machine's GPU (ANGLE / D3D11) like a real device; SwiftShader would draw S26 at a few fps. */
async function deviceBrowser(fallback: Browser, args: string[] = []): Promise<Browser> {
  if (process.env.QA_SWIFTSHADER) return fallback;
  if (args.length) {
    const b = await chromium.launch({ args });
    extra.push(() => b.close());
    return b;
  }
  gpu ??= await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  return gpu;
}

export interface HvOptions {
  viewport?: { width: number; height: number };
  /** Bản 2D: Chromium `--disable-webgl --disable-3d-apis`. */
  noWebGL?: boolean;
  reducedMotion?: boolean;
  hasTouch?: boolean;
}

export async function newPage(browser: Browser, o: HvOptions = {}) {
  const b = o.noWebGL ? await deviceBrowser(browser, ['--disable-webgl', '--disable-3d-apis']) : await deviceBrowser(browser);
  const ctx = await b.newContext({
    viewport: o.viewport ?? PHONE,
    baseURL: ORIGIN,
    hasTouch: o.hasTouch,
    reducedMotion: o.reducedMotion ? 'reduce' : 'no-preference',
  });
  opened.push(ctx);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  return { ctx, page };
}

export async function gvPage(browser: Browser, o: HvOptions = {}) {
  const { ctx, page } = await newPage(browser, { viewport: DESKTOP, ...o });
  await api(page, 'POST', '/api/dev/session', { role: 'GV' }, 201);
  return { ctx, page };
}
/** Seeded HV (hv1 … hv3) signed in through the real login. */
export async function seedHv(browser: Browser, n: 1 | 2 | 3, o: HvOptions = {}) {
  const { ctx, page } = await newPage(browser, o);
  await api(page, 'POST', '/api/auth/login', { email: `hv${n}@sat.dev`, password: 'HocVien2026' });
  const s = await api(page, 'GET', '/api/session');
  return { ctx, page, id: s.user.id as string };
}
/** A brand-new activated HV of the seeded workspace (clean data). */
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
/** A second device / tab of the same HV: copies the session cookie into a new context. */
export async function sameHvOtherDevice(browser: Browser, from: BrowserContext, o: HvOptions = {}) {
  const { ctx, page } = await newPage(browser, o);
  await ctx.addCookies(await from.cookies());
  return { ctx, page };
}
/** A second GV signs up at A02 (throttles cleared first) → its own workspace. */
export async function newWorkspace(browser: Browser) {
  const { ctx, page } = await newPage(browser, { viewport: DESKTOP });
  await call(page, 'DELETE', '/api/dev/throttles');
  const pw = 'GiaoVienB2026';
  const s = await api(page, 'POST', '/api/auth/register', { displayName: `GV B ${uid()}`, email: `gvb+${uid()}@sat.dev`, password: pw, passwordConfirm: pw }, 201);
  return { ctx, page, workspaceId: s.workspace?.id as string };
}
/** A new activated HV created by the GV signed in on `gv`. */
export async function hvOf(browser: Browser, gv: Page, o: HvOptions = {}) {
  const s = await api<{ id: string }>(gv, 'POST', '/api/students', { displayName: `HV QA ${uid()}`, email: `hv+${uid()}@sat.dev` });
  await api(gv, 'POST', `/api/students/${s.id}/activate`);
  const ws = (await api(gv, 'GET', '/api/session')).workspace.id as string;
  const { ctx, page } = await newPage(browser, o);
  await api(page, 'POST', '/api/dev/session', { role: 'HV', userId: s.id, workspaceId: ws }, 201);
  return { ctx, page, id: s.id };
}

/* ---------- wallet, clock, draws ---------- */

/** W(n). */
export async function wallet(page: Page, balance: number, earnedToday?: number) {
  return api(page, 'POST', '/api/dev/game/wallet', { balance, ...(earnedToday !== undefined ? { earnedToday } : {}) });
}
export async function balanceOf(page: Page): Promise<number> {
  return (await api(page, 'GET', '/api/game')).wallet.balance;
}
export async function serverNow(page: Page): Promise<number> {
  return new Date((await api(page, 'POST', '/api/dev/clock', { advanceMs: 0 })).now).getTime();
}
export async function advance(page: Page, ms: number) {
  return api(page, 'POST', '/api/dev/clock', { advanceMs: ms });
}
/** VN date "YYYY-MM-DD" of a server instant. */
export const vnDay = (t: number) => new Date(t + 7 * 3600_000).toISOString().slice(0, 10);
export const dmy = (day: string) => day.split('-').reverse().join('/');
export const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
/** "Đặt giờ hh:mm:ss": moves the server clock forward to the next VN `hh:mm:ss` (never back). Returns the new instant. */
export async function setVnTime(page: Page, hms: string): Promise<number> {
  const now = await serverNow(page);
  const vn = new Date(now + 7 * 3600_000);
  const [h, m, s] = hms.split(':').map(Number);
  let target = Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate(), h!, m!, s ?? 0) - 7 * 3600_000;
  if (target <= now) target += 86_400_000;
  await advance(page, target - now);
  return target;
}
/** Moves the server clock forward to VN `hh:mm:ss` of `day` (e.g. the open draw's day). */
export async function setVnTimeOn(page: Page, day: string, hms: string): Promise<number> {
  const now = await serverNow(page);
  const [y, mo, d] = day.split('-').map(Number);
  const [h, m, s] = hms.split(':').map(Number);
  const target = Date.UTC(y!, mo! - 1, d!, h!, m!, s ?? 0) - 7 * 3600_000;
  expect(target, `${day} ${hms} is in the past`).toBeGreaterThan(now);
  await advance(page, target - now);
  return target;
}
/** "Sang ngày": +24 h. */
export async function nextDay(page: Page) {
  return advance(page, 86_400_000);
}
/** Preset(a…j) for the draw open now. */
export async function preset(page: Page, numbers: number[]) {
  return api<{ day: string }>(page, 'POST', '/api/dev/lucky/preset', { numbers });
}
/** 10 winners containing `must` and none of `never`. */
export function winnersWith(must: number[], never: number[] = []): number[] {
  const out = [...must];
  for (let n = 100; out.length < 10; n--) if (!out.includes(n) && !never.includes(n)) out.push(n);
  return out;
}
export async function sweep(page: Page) {
  await api(page, 'POST', '/api/dev/lucky/sweep', {}, 204);
}
export async function pause(page: Page, paused: boolean) {
  return api(page, 'POST', '/api/dev/lucky/pause', { paused });
}
/** Sets 20:00:05 VN of the open draw's day (read with an HV session, or `day`) and runs a pass now (Quét). */
export async function drawNow(page: Page, day?: string) {
  const d = day ?? (await state(page)).open.day;
  await setVnTimeOn(page, d, '20:00:05');
  await sweep(page);
}
export async function state(page: Page): Promise<any> {
  return api(page, 'GET', '/api/lucky');
}
export async function buyApi(page: Page, numbers: number[], requestId = reqId(), day?: string) {
  const d = day ?? (await state(page)).open.day;
  return call(page, 'POST', '/api/lucky/tickets', { day: d, numbers, requestId });
}

/* ---------- S28 ---------- */

export async function lucky(page: Page): Promise<any> {
  const raw = await page.locator('[data-lucky]').getAttribute('data-lucky');
  return JSON.parse(raw ?? '{}');
}
export const rulesBox = (page: Page) => page.getByRole('dialog', { name: 'Cách chơi' });
export const confirmBox = (page: Page) => page.getByRole('dialog', { name: 'Xác nhận mua số' });
export const historyBox = (page: Page) => page.getByRole('dialog', { name: 'Lịch sử quay số' });
export const resultBox = (page: Page) => page.getByRole('dialog', { name: /^Kết quả quay số 20:00 · / });
export const cell = (page: Page, n: number) => page.locator(`.lucky-grid [data-n="${n}"]`);
export const buyButton = (page: Page) => page.getByRole('button', { name: 'Mua', exact: true });
export const selectBar = (page: Page) => page.locator('.lucky-select');
export const mine = (page: Page) => page.locator('.lucky-mine');
export const latest = (page: Page) => page.locator('.lucky-latest');

/** Opens S28 and waits until it has loaded; closes the first-time "Cách chơi" (đóng Cách chơi) unless `keepRules`. */
export async function openLucky(page: Page, o: { keepRules?: boolean; keepResult?: boolean } = {}) {
  await page.goto(S28);
  await waitLoaded(page);
  await settleBoxes(page, o);
}
export async function waitLoaded(page: Page) {
  await expect.poll(async () => (await lucky(page).catch(() => ({}))).status, { timeout: 30_000 }).toBe('ok');
}
/** The boxes that open by themselves: "Cách chơi" (first time) then the result box. */
export async function settleBoxes(page: Page, o: { keepRules?: boolean; keepResult?: boolean } = {}) {
  const s = await state(page);
  if (!s.rulesSeen) {
    await expect(rulesBox(page)).toBeVisible({ timeout: 5000 });
    if (o.keepRules) return;
    await rulesBox(page).getByRole('button', { name: 'Tôi đã hiểu' }).click();
    await expect(rulesBox(page)).toHaveCount(0);
  }
  if (s.unseen) {
    await expect(resultBox(page)).toBeVisible({ timeout: 5000 });
    if (o.keepResult) return;
    await resultBox(page).getByRole('button', { name: 'Đóng' }).click();
    await expect(resultBox(page)).toHaveCount(0);
  }
}
/** Chooses numbers on the grid by clicking their cells. */
export async function choose(page: Page, nums: number[]) {
  for (const n of nums) await cell(page, n).click();
}
/** Chooses `nums`, "Mua", "Xác nhận mua" and waits for "Đã mua …". */
export async function buyUi(page: Page, nums: number[]) {
  await choose(page, nums);
  await buyButton(page).click();
  await confirmBox(page).getByRole('button', { name: 'Xác nhận mua' }).click();
  await expect(page.locator('.lucky-select__msg')).toContainText(`Đã mua ${nums.length} số`, { timeout: 10_000 });
}
/** Visible text of an element without its `.sr-only` parts (what the eye reads). */
export async function visibleText(page: Page, selector: string): Promise<string> {
  return page.evaluate((sel) => {
    return [...document.querySelectorAll(sel)]
      .map((root) => {
        const c = root.cloneNode(true) as HTMLElement;
        c.querySelectorAll('.sr-only').forEach((e) => e.remove());
        return c.textContent ?? '';
      })
      .join('\n');
  }, selector);
}

/* ---------- S26 ---------- */

export async function village(page: Page): Promise<any> {
  const raw = await page.locator('[data-village]').first().getAttribute('data-village', { timeout: 3000 });
  return JSON.parse(raw ?? '{}');
}
export async function openMap(page: Page, scene: 'ready' | 'none' = 'ready') {
  await page.goto(MAP);
  if (scene === 'ready') await waitScene(page);
  await dismissMapBoxes(page);
}
export async function waitScene(page: Page, timeout = 40_000) {
  await expect.poll(async () => (await village(page).catch(() => ({}))).scene, { timeout }).toMatch(/^(3d|2d|still)$/);
  await page.waitForTimeout(600);
}
export async function dismissMapBoxes(page: Page) {
  const ok = page.getByRole('button', { name: 'Tôi đã hiểu' });
  const later = page.getByRole('button', { name: 'Để sau' });
  let quiet = 0;
  for (let k = 0; k < 60 && quiet < 5; k++) {
    let acted = false;
    for (const btn of [ok, later])
      if (await btn.isVisible().catch(() => false)) {
        acted = true;
        await btn.click({ timeout: 1500 }).catch(() => undefined);
      }
    if (acted) quiet = 0;
    else quiet++;
    await page.waitForTimeout(400);
  }
}
export async function waitWalk(page: Page, timeout = 40_000) {
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 10_000 }).toBe(true);
  await expect.poll(async () => (await village(page)).player.walking, { timeout }).toBe(false);
}
export const guideButton = (page: Page) => page.getByRole('button', { name: 'Chỉ đường', exact: true });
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
export async function bodyPoint(page: Page, id: string, frac = 0.5): Promise<[number, number]> {
  const b = (await label(page, id).boundingBox())!;
  const v = await village(page);
  const raised = Number(v.labels?.[id] ?? 0);
  const d = v.doors[id] as number[];
  const ax = b.x + b.width / 2;
  const ay = b.y + b.height + raised;
  return [ax + (d[2]! - ax) * frac, ay + (d[3]! - ay) * frac];
}
export async function drag(page: Page, x: number, y: number, dx: number, dy: number, steps = 10) {
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let s = 1; s <= steps; s++) await page.mouse.move(x + (dx * s) / steps, y + (dy * s) / steps);
  await page.mouse.up();
  await page.waitForTimeout(200);
}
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
export async function labelBoxes(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('.village-label[data-item]')]
      .filter((el) => getComputedStyle(el).visibility !== 'hidden' && el.offsetParent !== null)
      .map((el) => {
        const r = el.getBoundingClientRect();
        return { id: el.dataset.item!, x: r.x, y: r.y, w: r.width, h: r.height };
      })
      .filter((b) => b.x + b.w > 0 && b.y + b.h > 0 && b.x < innerWidth && b.y < innerHeight),
  );
}
export const overlap = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
/** "Lịch sử xu" on S26: the rows as [label, amount, meta text]. */
export async function coinHistory(page: Page) {
  await clickAt(page, page.getByRole('button', { name: 'Lịch sử xu' }));
  const sheet = page.getByRole('dialog', { name: 'Lịch sử xu' });
  await expect(sheet.locator('.coin-history__row').first().or(sheet.locator('.coin-history__empty'))).toBeVisible({ timeout: 10_000 });
  const rows = await sheet.locator('.coin-history__row').evaluateAll((els) =>
    els.map((e) => ({
      label: e.querySelector('.coin-history__label')?.textContent ?? '',
      amount: e.querySelector('.coin-history__amount')?.textContent ?? '',
      text: (e as HTMLElement).innerText,
    })),
  );
  return { sheet, rows };
}
