/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API / data-attribute JSON */
// Shared steps of the 017 QA scripts (S27 runner lobby, S23 run, S24 Store, T28, "Lịch sử xu"), set up as test-cases.md
// "Dữ liệu và tài khoản dùng chung" says. Not a test file. Port-aware (SAT_QA_PORT), after specs/019-*/testing/e2e/helpers.ts.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { type Browser, type BrowserContext, type Page, chromium, expect } from '@playwright/test';

export const PORT = Number(process.env['SAT_QA_PORT'] ?? 4173);
export const ORIGIN = `http://127.0.0.1:${PORT}`;
export const DESKTOP = { width: 1280, height: 800 };
export const PHONE = { width: 390, height: 844 };

export const MAP = '/giai-tri';
export const LOBBY = '/giai-tri/chay-cung-chibi';
export const S22 = '/tu-hoc/tro-choi';
export const S23 = '/tu-hoc/tro-choi/luot-choi';
export const S24 = '/tu-hoc/cua-hang';
export const T28 = '/gv/kho-tu-hoc/gia-cua-hang';
export const NOT_FOUND_TEXT = 'Không tìm thấy nội dung bạn yêu cầu.';

export const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/** Screenshot evidence: into QA_SHOTS or the replay run folder. */
export function shotDir(): string | undefined {
  return process.env.QA_SHOTS ?? (process.env.SAT_MODULE_RUN_DIR && join(process.env.SAT_MODULE_RUN_DIR, 'screenshots'));
}
export async function evidence(page: Page, tc: string, n: number | string = 1): Promise<void> {
  const dir = shotDir();
  if (!dir) return;
  mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: join(dir, `${tc}-${n}.png`) }).catch(() => undefined);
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
const extra: Browser[] = [];
export async function closeOpened() {
  for (const c of opened.splice(0)) await c.close().catch(() => undefined);
  for (const b of extra.splice(0)) await b.close().catch(() => undefined);
  if (gpu) await gpu.close().catch(() => undefined);
  gpu = null;
}
async function deviceBrowser(args: string[] = []): Promise<Browser> {
  if (args.length) {
    const b = await chromium.launch({ args });
    extra.push(b);
    return b;
  }
  gpu ??= await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  return gpu;
}

export interface HvOptions {
  viewport?: { width: number; height: number };
  noWebGL?: boolean;
  reducedMotion?: boolean;
  hasTouch?: boolean;
  deviceScaleFactor?: number;
}

export async function newPage(_browser: Browser | null, o: HvOptions = {}) {
  const b = o.noWebGL ? await deviceBrowser(['--disable-webgl', '--disable-3d-apis']) : await deviceBrowser();
  const ctx = await b.newContext({
    viewport: o.viewport ?? PHONE,
    baseURL: ORIGIN,
    hasTouch: o.hasTouch,
    deviceScaleFactor: o.deviceScaleFactor,
    reducedMotion: o.reducedMotion ? 'reduce' : 'no-preference',
  });
  opened.push(ctx);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  return { ctx, page };
}

/** The seeded GV (Cô Lan) through the dev session. */
export async function gv(browser: Browser | null, o: HvOptions = {}) {
  const { ctx, page } = await newPage(browser, { viewport: DESKTOP, ...o });
  await api(page, 'POST', '/api/dev/session', { role: 'GV' }, 201);
  return { ctx, page };
}

/** A brand-new activated HV of the seeded workspace (no class, wallet 0). */
export async function newHv(browser: Browser | null, o: HvOptions = {}) {
  const g = await newPage(browser, { viewport: DESKTOP });
  await api(g.page, 'POST', '/api/dev/session', { role: 'GV' }, 201);
  const r = await hvOf(browser, g.page, o);
  await g.ctx.close();
  return r;
}
/** A new activated HV of the workspace of the GV signed in on `gvPage`. */
export async function hvOf(browser: Browser | null, gvPage: Page, o: HvOptions = {}) {
  const name = `HV QA ${uid()}`;
  const s = await api<{ id: string }>(gvPage, 'POST', '/api/students', { displayName: name, email: `hv+${uid()}@sat.dev` });
  await api(gvPage, 'POST', `/api/students/${s.id}/activate`);
  const { ctx, page } = await newPage(browser, o);
  await api(page, 'POST', '/api/dev/session', { role: 'HV', userId: s.id }, 201);
  return { ctx, page, id: s.id, name };
}
/** A second GV (workspace B) signed up through A02's API. */
export async function newWorkspace(browser: Browser | null) {
  const { ctx, page } = await newPage(browser, { viewport: DESKTOP });
  await call(page, 'DELETE', '/api/dev/throttles');
  const s = await api<{ workspace: { id: string } }>(page, 'POST', '/api/auth/register', {
    displayName: 'Cô Bình',
    email: `gvqa+${uid()}@sat.dev`,
    password: 'Binh2026x',
    passwordConfirm: 'Binh2026x',
  });
  return { ctx, page, workspaceId: s.workspace.id };
}

/* ---------- 017 preconditions ---------- */

export async function voc30(page: Page) {
  return api(page, 'POST', '/api/dev/game/vocabulary', { preset: 'sample' });
}
export interface Word {
  level: number | string;
  hanzi: string;
  pinyin: string;
  meaning: string;
  audio?: boolean;
}
export async function words(page: Page, list: Word[], replace: boolean) {
  return api(page, 'POST', '/api/dev/game/vocabulary', { words: list, replace });
}
/** n distinct made-up HSK words (unique hanzi + pinyin). */
const HAN = '甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥金木水火土日月星山川风云雨雪花草竹石'.split('');
const PY = ['jiǎ', 'yǐ', 'bǐng', 'dīng', 'wù', 'jǐ', 'gēng', 'xīn', 'rén', 'guǐ', 'zǐ', 'chǒu', 'yín', 'mǎo', 'chén', 'sì', 'wǔ', 'wèi', 'shēn', 'yǒu', 'xū', 'hài', 'jīn', 'mù', 'shuǐ', 'huǒ', 'tǔ', 'rì', 'yuè', 'xīng', 'shān', 'chuān', 'fēng', 'yún', 'yǔ', 'xuě', 'huā', 'cǎo', 'zhú', 'shí'];
export function makeWords(level: number | string, n: number, opts: { audio?: boolean | ((i: number) => boolean); prefix?: string; offset?: number } = {}): Word[] {
  const out: Word[] = [];
  for (let k = 0; k < n; k++) {
    const i = k + (opts.offset ?? 0);
    const a = HAN[i % HAN.length]!;
    const b = HAN[(i * 7 + 3) % HAN.length]!;
    out.push({
      level,
      hanzi: `${opts.prefix ?? ''}${a}${b}`,
      pinyin: `${PY[i % PY.length]}${PY[(i * 7 + 3) % PY.length]}${k}`.replace(/\d+$/, (d) => ['', 'a', 'o', 'e', 'i', 'u'][Number(d) % 6] + 'n'.repeat(Math.floor(Number(d) / 6))),
      meaning: `nghĩa ${opts.prefix ?? ''}${level}-${i}`,
      audio: typeof opts.audio === 'function' ? opts.audio(k) : opts.audio,
    });
  }
  return out;
}
/** W(…): sets the signed-in HV's wallet (no transaction). */
export async function wallet(page: Page, w: { balance?: number; earnedToday?: number; best?: number | null; owned?: string[] }) {
  return api(page, 'POST', '/api/dev/game/wallet', w);
}
export async function storeItems(page: Page): Promise<any[]> {
  const s = await api(page, 'GET', '/api/store');
  return s.items ?? s;
}

/* ---------- S27 runner lobby / runs ---------- */

export const playButton = (page: Page) => page.getByRole('button', { name: 'Vào chơi' });
export async function openLobby(page: Page) {
  await page.goto(LOBBY);
  await expect(playButton(page)).toBeVisible({ timeout: 30_000 });
}
/** V26-96: the lobby has no "Chế độ chơi" any more — every run is 3D; "Chế độ đơn giản" is gone (scripts using it are obsolete). */
export async function chooseMode(_page: Page, mode: '3D' | 'Chế độ đơn giản') {
  if (mode !== '3D') throw new Error('"Chế độ đơn giản" was removed by V26-96');
}
/** "Vào chơi" from the lobby (3D only since V26-96). */
export async function play(page: Page, mode: '3D' | 'Chế độ đơn giản') {
  await chooseMode(page, mode);
  await playButton(page).click();
  await expect(page).toHaveURL(/luot-choi/, { timeout: 20_000 });
}
export async function gameState(page: Page): Promise<any> {
  const raw = await page.locator('[data-game-state]').first().getAttribute('data-game-state');
  return JSON.parse(raw ?? 'null');
}
/** One simple-mode answer: picks option `k` (default 0), waits ≥ 1.6 s from the previous answer, then "Câu tiếp". */
export async function simpleAnswer(page: Page, k = 0, next = true) {
  await page.waitForTimeout(1650);
  await page.getByRole('group', { name: 'Đáp án' }).getByRole('button').nth(k).click();
  const nx = page.getByRole('button', { name: /^(Câu tiếp|Xem kết quả)$/ });
  await expect(nx).toBeVisible({ timeout: 10_000 });
  if (next) await nx.click();
}
/** Starts a run through the API. */
export async function startRun(page: Page, body: Record<string, unknown> = {}) {
  return call(page, 'POST', '/api/game/runs', { level: 1, sound: true, ...body });
}

/* ---------- S26 (019) ---------- */

export async function village(page: Page): Promise<any> {
  const raw = await page.locator('[data-village]').first().getAttribute('data-village');
  return JSON.parse(raw ?? '{}');
}
/** 020's rules accepted and 023's daily box marked seen through the API, so S26 opens without a box over it. */
export async function quietMap(page: Page) {
  await call(page, 'POST', '/api/city/rules');
  const today = (await call(page, 'GET', '/api/missions/today')).body;
  const day = today?.day ?? today?.missions?.day;
  if (day) await call(page, 'POST', '/api/missions/seen', { what: 'box', day });
}
/** Opens S26 and waits for the 3D (or 2D) map. */
export async function openMap(page: Page) {
  await quietMap(page);
  await page.goto(MAP);
  await expect
    .poll(async () => (await village(page).catch(() => ({}))).scene, { timeout: 40_000 })
    .toMatch(/^(3d|2d|still)$/);
  await page.waitForTimeout(500);
}
/** Keyboard list "Công trình trên bản đồ": focus the building's entry and press Enter (opens at once). */
export async function openFromList(page: Page, id: 'runner' | 'store' | 'quiz') {
  const b = page.getByRole('list', { name: 'Công trình trên bản đồ' }).locator(`button[data-item="${id}"]`).first();
  await b.focus();
  await page.keyboard.press('Enter');
}

/** A fresh workspace (second GV) with one new HV; `vocab` = VOC30 unless false. Vocabulary is per workspace. */
export async function isolatedHv(browser: Browser | null, o: HvOptions & { vocab?: boolean } = {}) {
  const w = await newWorkspace(browser);
  if (o.vocab !== false) await voc30(w.page);
  const h = await hvOf(browser, w.page, o);
  return { ...h, gvPage: w.page };
}

export const label = (page: Page, id: string) => page.locator(`.village-label[data-item="${id}"]`);
export async function drag(page: Page, x: number, y: number, dx: number, dy: number, steps = 10) {
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let s = 1; s <= steps; s++) await page.mouse.move(x + (dx * s) / steps, y + (dy * s) / steps);
  await page.mouse.up();
  await page.waitForTimeout(200);
}
/** Drags the map until building `id`'s floating name sits near the middle (019 helpers). */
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
/** A mouse click on a building's floating name (= on the building) once it is in view. */
export async function clickBuilding(page: Page, id: string) {
  await bringIntoView(page, id);
  const b = (await label(page, id).boundingBox())!;
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
}

/** A mouse click on a building's body: halfway between the anchor under its floating name and its door on screen (019 helpers). */
export async function tapBody(page: Page, id: string) {
  const b = (await label(page, id).boundingBox())!;
  const v = await village(page);
  const raised = Number(v.labels?.[id] ?? 0);
  const d = v.doors[id] as number[];
  const ax = b.x + b.width / 2;
  const ay = b.y + b.height + raised;
  await page.mouse.click(ax + (d[2]! - ax) * 0.5, ay + (d[3]! - ay) * 0.5);
}

/* ---------- 3D run driven on the page clock (plan §11) ---------- */

export interface BotOptions {
  /** Dodge obstacles (default true). */
  dodge?: boolean;
  /** At a question's gates: run into the right gate, a wrong one, or ignore (default 'right'). */
  answer?: 'right' | 'wrong' | 'none';
  /** Steer onto coins when it is safe. */
  coins?: boolean;
  /** Steer INTO obstacles (no jump / slide). */
  seek?: boolean;
}
type Lane = -1 | 0 | 1;
/**
 * The "bot né" of test-cases.md: reads `[data-game-state]` (published every 100 ms of page time) and presses keys like a
 * player. The page clock must be installed before the run started; `step()` advances it.
 */
export class Bot {
  runMs = 0;
  qSeen: { i: number; at: number } | null = null;
  last: any = null;
  log: any[] = [];
  /** Page time (ms) driven by this bot and of its last key press: the state is published every 100 ms, so a press is
   * not repeated before a fresh state shows its effect. */
  clockMs = 0;
  pressedAt = -1000;
  constructor(
    readonly page: Page,
    public o: BotOptions = {},
  ) {}
  async state() {
    return gameState(this.page);
  }
  async step(ms = 100) {
    const before = this.last?.phase;
    await this.page.clock.runFor(ms);
    this.clockMs += ms;
    const s = await this.state();
    if (!s) return s;
    if (s.phase === 'running' || s.phase === 'paused' || s.phase === 'ended') this.runMs = tOf(s.distance);
    this.last = s;
    if (s.phase !== 'running') return s;
    if (s.question && this.qSeen?.i !== s.question.i) this.qSeen = { i: s.question.i, at: this.runMs };
    if (this.clockMs - this.pressedAt < 160) return s;
    await this.act(s);
    return s;
  }
  private async act(s: any) {
    const speed = 8 * s.speedFactor;
    const lane = s.lane as Lane;
    const rows = (s.next ?? []) as any[];
    const obst = rows.filter((r) => r.obstacles);
    const near = obst.find((r) => r.d - s.distance <= 14 && r.d - s.distance > 0);
    let target: Lane | null = null;
    const answer = this.o.answer ?? 'right';
    if (s.question && this.qSeen && this.runMs - this.qSeen.at >= 3300 && answer !== 'none') {
      const right = (s.question.correct - 1) as Lane;
      target = answer === 'right' ? right : ((right === 1 ? 0 : right + 1) as Lane);
    } else if (this.o.seek && near) {
      const o = near.obstacles.find((x: any) => x.kind === 'block') ?? near.obstacles[0];
      target = o.lane;
    } else if ((this.o.dodge ?? true) && near) {
      const kinds = new Map<number, string>(near.obstacles.map((o: any) => [o.lane, o.kind]));
      if (!kinds.has(lane)) target = lane;
      else {
        const free = ([-1, 0, 1] as Lane[]).filter((l) => !kinds.has(l)).sort((a, b) => Math.abs(a - lane) - Math.abs(b - lane));
        if (free.length) target = free[0]!;
        else if (kinds.get(lane) === 'block') {
          const soft = ([-1, 0, 1] as Lane[]).filter((l) => kinds.get(l) !== 'block').sort((a, b) => Math.abs(a - lane) - Math.abs(b - lane));
          target = soft[0] ?? lane;
        } else target = lane;
      }
    } else if (this.o.coins) {
      const coin = rows.find((r) => r.coin !== undefined && r.d > s.distance);
      if (coin) {
        const clash = obst.some((r) => r.d < coin.d + 2 && r.obstacles.some((o: any) => o.lane === coin.coin));
        if (!clash) target = coin.coin;
      }
    }
    if (target !== null && target !== lane) {
      this.pressedAt = this.clockMs;
      await this.page.keyboard.press(target < lane ? 'ArrowLeft' : 'ArrowRight');
      return;
    }
    if (!this.o.seek && (this.o.dodge ?? true) && near && near.d - s.distance <= speed * 0.3) {
      const mine = near.obstacles.find((o: any) => o.lane === lane);
      if (mine?.kind === 'low' || mine?.kind === 'high') {
        this.pressedAt = this.clockMs;
        await this.page.keyboard.press(mine.kind === 'low' ? 'ArrowUp' : 'ArrowDown');
      }
    }
  }
  /** Steps until `until(state)` holds or `maxMs` of page time passed. */
  async until(until: (s: any) => boolean, maxMs = 120_000, ms = 100) {
    for (let t = 0; t < maxMs; t += ms) {
      const s = await this.step(ms);
      if (s && until(s)) return s;
    }
    throw new Error(`bot: condition not met in ${maxMs} ms; last ${JSON.stringify(this.last)}`);
  }
}
/** Installs the page clock and pauses it (Playwright lets an installed clock flow until paused). */
export async function freezeClock(page: Page) {
  // a page may run several 3D runs: install once, then pause again from the page's own (fake) time
  await page.clock.install().catch(() => undefined);
  const now = await page.evaluate(() => Date.now()).catch(() => Date.now());
  await page.clock.pauseAt(new Date(Math.max(now, Date.now()) + 1000));
}
/** Running time (ms) of the engine for a distance (inverse of engine distanceAt: 8 m/s rising to 16 m/s over 180 s). */
export function tOf(d: number): number {
  const slope = 8 / 180;
  if (d <= 8 * 180 + (slope * 180 * 180) / 2) return ((-8 + Math.sqrt(64 + 2 * slope * d)) / slope) * 1000;
  return (180 + (d - 2160) / 16) * 1000;
}
/** Lobby → clock installed → "Vào chơi" 3D → countdown run through (3 × 1 s). */
export async function start3d(page: Page, opts: { countdown?: boolean; sound?: boolean; lobby?: boolean } = {}): Promise<any> {
  if (opts.lobby !== false) await openLobby(page);
  if (opts.sound) {
    const sw = page.getByRole('switch', { name: 'Âm thanh' }).or(page.getByRole('checkbox', { name: 'Âm thanh' }));
    if (!(await sw.isChecked())) await sw.click();
  }
  await freezeClock(page);
  const started = page.waitForResponse((r) => r.url().endsWith('/api/game/runs') && r.request().method() === 'POST');
  await play(page, '3D');
  const run = await (await started).json();
  await page.locator('[data-testid="run-stage"]').waitFor({ state: 'attached', timeout: 30_000 });
  // the scene loads (real time) while the page clock stands still: run 1 frame at a time until the state is published
  for (let k = 0; k < 200 && !(await page.locator('[data-game-state]').count()); k++) {
    await page.waitForTimeout(100);
    await page.clock.runFor(16);
  }
  await expect(page.locator('[data-game-state]')).toBeAttached();
  if (opts.countdown !== false) for (let k = 0; k < 3; k++) await page.clock.runFor(1000);
  return run;
}
/** Engine distance (m) after t ms of running (engine distanceAt). */
export function dAt(t: number): number {
  const s = t / 1000;
  const slope = 8 / 180;
  return s <= 180 ? 8 * s + (slope * s * s) / 2 : 8 * 180 + (slope * 180 * 180) / 2 + 16 * (s - 180);
}
export const banner = (page: Page) => page.locator('.run-hud__banner');
export const lives = async (page: Page) =>
  Number((await page.locator('.run-hud__lives').getAttribute('aria-label'))?.replace(/\D/g, ''));

/**
 * The page clock runs a 3D run faster than real time; the server refuses a result whose activeMs exceeds its own
 * elapsed time (endedInFuture, NFR-5). Before ending such a run, move the server clock on by `ms` (dev only).
 */
export async function serverCatchUp(page: Page, ms: number) {
  await api(page, 'POST', '/api/dev/clock', { advanceMs: Math.ceil(ms) });
}
export async function serverClockReset(page: Page) {
  await call(page, 'DELETE', '/api/dev/clock');
}
/** "Tạm dừng" → "Kết thúc lượt" on a paused page clock; the server clock is moved on first. */
export async function endRun3d(page: Page, bot?: Bot) {
  if (bot) await serverCatchUp(page, bot.runMs + 10_000);
  await page.getByRole('button', { name: 'Tạm dừng' }).click();
  await page.clock.runFor(200);
  await page.getByRole('dialog', { name: 'Tạm dừng' }).getByRole('button', { name: 'Kết thúc lượt' }).click();
  await page.clock.runFor(300);
  await expect(page.getByRole('dialog', { name: 'Kết thúc lượt' })).toBeVisible();
}

/* ---------- VOC30 words (oracle for answering Chế độ đơn giản like a user who knows the word) ---------- */

import { readFileSync } from 'node:fs';
import { dirname as _dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = _dirname(fileURLToPath(import.meta.url));
/** The dev preset (VOC30) of `apps/api/src/modules/game/vocabulary.port.ts`, level 1 and 2. */
export function voc30Words(): Word[] {
  const src = readFileSync(join(HERE, '..', '..', '..', '..', 'apps', 'api', 'src', 'modules', 'game', 'vocabulary.port.ts'), 'utf8');
  const out: Word[] = [];
  let level = 0;
  for (const line of src.split('\n')) {
    const lv = line.match(/^\s*'(\d)': \[/);
    if (lv) level = Number(lv[1]);
    const m = line.match(/^\s*\['([^']+)', '([^']+)', '([^']+)'\],?/);
    if (m && level) out.push({ level, hanzi: m[1]!, pinyin: m[2]!, meaning: m[3]! });
  }
  return out;
}
/**
 * Plays the open Chế độ đơn giản run on S23: `right` first answers correct, the rest wrong (≥ 1.65 s apart, sound off so
 * no listening question), then "Xem kết quả".
 */
export async function simplePlay(page: Page, vocab: Word[], right: number) {
  for (let i = 0; i < 10; i++) {
    const prompt = (await page.locator('.simple-run__prompt').innerText()).replace(/\s+/g, ' ').trim();
    const opts = page.getByRole('group', { name: 'Đáp án' }).getByRole('button');
    const texts = (await opts.allInnerTexts()).map((t) => t.trim());
    let ok = -1;
    const pm = prompt.match(/^Chọn chữ Hán của: (.+)$/);
    if (pm) ok = texts.findIndex((t) => vocab.some((w) => w.hanzi === t && w.meaning === pm[1]));
    else {
      const h = prompt.split(' · ')[0]!.trim();
      ok = texts.findIndex((t) => vocab.some((w) => w.hanzi === h && w.pinyin === t));
    }
    expect(ok, `đáp án đúng của "${prompt}"`).toBeGreaterThanOrEqual(0);
    await page.waitForTimeout(1650);
    await opts.nth(i < right ? ok : (ok + 1) % 3).click();
    await page.getByRole('button', { name: /^(Câu tiếp|Xem kết quả)$/ }).click();
  }
}

/* ---------- part 2 (TC-097 …) ---------- */

/** A seeded HV (hv1…hv3@sat.dev / HocVien2026) signed in through the login API (A01's request). */
export async function seedHv(browser: Browser | null, n: 1 | 2 | 3, o: HvOptions = {}) {
  const { ctx, page } = await newPage(browser, o);
  await call(page, 'DELETE', '/api/dev/throttles');
  await api(page, 'POST', '/api/auth/login', { email: `hv${n}@sat.dev`, password: 'HocVien2026' });
  const s = await api(page, 'GET', '/api/session');
  return { ctx, page, id: s.user.id as string };
}
export const rid = () => crypto.randomUUID();
/** One simple-mode run through the API: `n` answers ≥ 1.6 s apart (choice 0), then the result. */
export async function apiSimpleRun(page: Page, n: number, level: number | string = 1) {
  const run = await api(page, 'POST', '/api/game/runs', { mode: 'simple', level, sound: false });
  const graded: any[] = [];
  const t0 = Date.now();
  for (let i = 0; i < n; i++) {
    await page.waitForTimeout(1650);
    graded.push(await api(page, 'POST', `/api/game/runs/${run.runId}/answers`, { i, choice: 0, answerId: rid() }));
  }
  const body = { submissionId: rid(), endedAt: new Date().toISOString(), activeMs: Math.max(0, Date.now() - t0 - 300), coins: 0, distance: null, endReason: 'simpleDone', answers: [] };
  const result = await call(page, 'POST', `/api/game/runs/${run.runId}/result`, body);
  return { run, graded, body, result };
}
/** Index of the right option of the simple question on screen (VOC30 oracle; sound off, so no listening question). */
export async function simpleRightIndex(page: Page, vocab: Word[]): Promise<number> {
  const prompt = (await page.locator('.simple-run__prompt').innerText()).replace(/\s+/g, ' ').trim();
  const texts = (await page.getByRole('group', { name: 'Đáp án' }).getByRole('button').allInnerTexts()).map((t) => t.trim());
  const pm = prompt.match(/^Chọn chữ Hán của: (.+)$/);
  if (pm) return texts.findIndex((t) => vocab.some((w) => w.hanzi === t && w.meaning === pm[1]));
  const h = prompt.split(' · ')[0]!.trim();
  return texts.findIndex((t) => vocab.some((w) => w.hanzi === h && w.pinyin === t));
}
/** Answers the simple question on screen right or wrong (≥ 1.65 s after the previous one); `next` clicks "Câu tiếp". */
export async function simpleOne(page: Page, vocab: Word[], right: boolean, next = true) {
  const ok = await simpleRightIndex(page, vocab);
  expect(ok).toBeGreaterThanOrEqual(0);
  await page.waitForTimeout(1650);
  await page.getByRole('group', { name: 'Đáp án' }).getByRole('button').nth(right ? ok : (ok + 1) % 3).click();
  const nx = page.getByRole('button', { name: /^(Câu tiếp|Xem kết quả)$/ });
  await expect(nx).toBeVisible({ timeout: 10_000 });
  if (next) await nx.click();
  return ok;
}
/** A class "Đang học" of the GV on `gvPage` with these students (curriculum HSK 1 created for it). */
export async function makeClass(gvPage: Page, studentIds: string[]) {
  const curriculumId = (await api(gvPage, 'POST', '/api/curricula', { name: `GT QA 017 ${uid()}`, hsk: 1 })).id;
  return api(gvPage, 'POST', '/api/classes', { name: `Lớp QA ${uid()}`, startDate: '2026-11-01', curriculumId, studentIds, createKey: `qa-${uid()}` });
}
/** T28 through its API: the workspace price of `id` on the GV's page. */
export async function priceRow(gvPage: Page, id: string): Promise<any> {
  const p = await api(gvPage, 'GET', '/api/store/prices');
  return ((p.items ?? p) as any[]).find((r) => r.id === id);
}
export async function setPrice(gvPage: Page, id: string, price: number) {
  const row = await priceRow(gvPage, id);
  return api(gvPage, 'PUT', `/api/store/prices/${id}`, { price, expectedVersion: row.version });
}
/** Collects the JSON bodies of every /api GET answered on `page` (url → body). */
export function recordJson(page: Page) {
  const seen = new Map<string, any>();
  page.on('response', async (r) => {
    if (!r.url().includes('/api/') || r.request().method() !== 'GET') return;
    try {
      seen.set(r.url().replace(/^https?:\/\/[^/]+/, ''), await r.json());
    } catch {
      /* not JSON */
    }
  });
  return seen;
}
/** Every key name used anywhere in a JSON value. */
export function jsonKeys(v: unknown, out = new Set<string>()): Set<string> {
  if (Array.isArray(v)) v.forEach((x) => jsonKeys(x, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) (out.add(k), jsonKeys(x, out));
  return out;
}
/**
 * Text nodes inside `scope` whose colour / effective background contrast is below `min` (WCAG formula; the background is the
 * first opaque ancestor colour; text over a background image / gradient is skipped and counted).
 */
export async function contrastFails(page: Page, scope = 'body', min = 4.5) {
  return page.evaluate(
    ({ scope, min }) => {
      const parse = (c: string) => (c.match(/[\d.]+/g) ?? []).map(Number);
      const lum = ([r, g, b]: number[]) => {
        const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
        return 0.2126 * f(r!) + 0.7152 * f(g!) + 0.0722 * f(b!);
      };
      const out: string[] = [];
      let skipped = 0;
      const root = document.querySelector(scope);
      if (!root) return { fails: ['no scope'], skipped };
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const seen = new Set<Element>();
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const el = n.parentElement;
        if (!el || seen.has(el) || !n.textContent?.trim()) continue;
        seen.add(el);
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        if (r.width === 0 || r.height === 0 || cs.visibility === 'hidden' || el.closest('[aria-hidden="true"], .sr-only')) continue;
        if (Number(cs.opacity) === 0) continue;
        const fg = parse(cs.color);
        let bg: number[] | null = null;
        for (let a: Element | null = el; a; a = a.parentElement) {
          const s = getComputedStyle(a);
          if (s.backgroundImage !== 'none') break;
          const c = parse(s.backgroundColor);
          if (c.length === 3 || (c.length === 4 && c[3]! >= 0.95)) {
            bg = c.slice(0, 3);
            break;
          }
        }
        if (!bg) {
          skipped++;
          continue;
        }
        const [l1, l2] = [lum(fg), lum(bg)].sort((x, y) => y - x);
        const ratio = (l1! + 0.05) / (l2! + 0.05);
        if (ratio < min) out.push(`${n.textContent.trim().slice(0, 40)} = ${ratio.toFixed(2)} (${cs.color} on rgb(${bg.join(',')}))`);
      }
      return { fails: out, skipped };
    },
    { scope, min },
  );
}
/** 003 / 005 precondition through the GV API: a class "Đang học" with one published lesson and one MCQ exercise set
 * whose deadline (hạn nộp) is in 7 days. Returns ids for S05 `/hv/lop/<cls>/bai-tap/<set>`. */
export async function classWithSet(gvPage: Page, studentIds: string[]) {
  const pid = (p: string) => `${p}${uid()}`;
  const cur = (await api(gvPage, 'POST', '/api/curricula', { name: `GT QA 017 ${uid()}`, hsk: 1 })).id as string;
  const les = (await api(gvPage, 'POST', `/api/curricula/${cur}/lessons`, { name: 'Bài 1' })).id as string;
  const item = (await api(gvPage, 'POST', `/api/lessons/${les}/items`, { section: 'exercise' })).itemId as string;
  const lesson = await api(gvPage, 'GET', `/api/lessons/${les}`);
  const v = lesson.items.find((i: any) => i.id === item).version;
  const q = { id: pid('q'), type: 'mcq', prompt: '你好 là gì?', image: null, explanation: '', multi: false, points: 1, options: [{ id: pid('o'), text: 'Xin chào', image: null, correct: true }, { id: pid('o'), text: 'Tạm biệt', image: null, correct: false }] };
  await api(gvPage, 'POST', `/api/lessons/${les}/items/${item}/publish`, { expectedVersion: v, title: 'Bộ bài tập QA', content: { instructions: '', stepId: null, questions: [q] } });
  const l2 = await api(gvPage, 'GET', `/api/lessons/${les}`);
  await api(gvPage, 'POST', `/api/lessons/${les}/publish`, { expectedVersion: l2.version, itemIds: [] });
  const today = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
  const cls = (await api(gvPage, 'POST', '/api/classes', { name: `Lớp QA ${uid()}`, startDate: today, curriculumId: cur, studentIds, createKey: `qa-${uid()}` })).id as string;
  const due = new Date(Date.now() + 7 * 3600_000 + 7 * 86_400_000).toISOString().slice(0, 10);
  await api(gvPage, 'PUT', `/api/classes/${cls}/deadlines`, { target: { setId: item }, date: due });
  return { cls, set: item, lesson: les };
}
/** The HV header holding the cart link "Cửa hàng": overlaps (px²) between its visible controls / title, and boxes. */
export async function headerLayout(page: Page) {
  return page.evaluate(() => {
    const cart = [...document.querySelectorAll<HTMLElement>('a, button')].find((e) => (e.getAttribute('aria-label') ?? e.textContent ?? '').trim() === 'Cửa hàng' && e.getBoundingClientRect().width > 0);
    if (!cart) return null;
    const bar = cart.closest('header') ?? cart.parentElement!;
    const parts = [...bar.querySelectorAll<HTMLElement>('h1, h2, a, button, [class*="title"]')].filter((e) => {
      const r = e.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && !e.contains(cart) && !cart.contains(e) && getComputedStyle(e).visibility !== 'hidden';
    });
    const box = (e: HTMLElement) => e.getBoundingClientRect();
    const c = box(cart);
    const overlaps: string[] = [];
    for (const p of parts) {
      if (parts.some((q) => q !== p && q.contains(p))) continue;
      const r = box(p);
      const w = Math.min(r.right, c.right) - Math.max(r.left, c.left);
      const h = Math.min(r.bottom, c.bottom) - Math.max(r.top, c.top);
      if (w > 0 && h > 0) overlaps.push(`${(p.textContent ?? '').trim().slice(0, 20)} ${Math.round(w)}×${Math.round(h)}`);
    }
    const title = bar.querySelector<HTMLElement>('h1, [class*="title"]');
    const tr = title?.getBoundingClientRect();
    return {
      cart: {
        x: c.x, y: c.y, w: c.width, h: c.height, right: window.innerWidth - c.right,
        // "góc phải": no header control further right, and in the right third of the bar
        rightmost: !parts.some((p) => p.getBoundingClientRect().right > c.right + 0.5) && c.left >= bar.getBoundingClientRect().left + (bar.getBoundingClientRect().width * 2) / 3,
      },
      overlaps,
      title: title ? { text: title.textContent?.trim(), visible: !!tr && tr.width > 0 && tr.right <= window.innerWidth && tr.left >= 0 } : null,
      outside: parts.filter((p) => box(p).right > window.innerWidth + 0.5 || box(p).left < -0.5).map((p) => (p.textContent ?? '').trim().slice(0, 20)),
      overflow: document.scrollingElement!.scrollWidth - document.scrollingElement!.clientWidth,
    };
  });
}
/**
 * V26-105 (AC-17.1): the HV header `header.hv-head` — every visible control (accessible name, tooltip, icons, href), anything
 * in it that names, draws or links to the Store (name / tooltip "Cửa hàng", cart icon, class "cart", `data-store-opener`,
 * href `/tu-hoc/cua-hang`), Store links elsewhere in the HV shell, the screen name and controls outside the window.
 * `null` when the screen shows no HV header.
 */
export async function headerStore(page: Page) {
  return page.evaluate(() => {
    const head = [...document.querySelectorAll<HTMLElement>('header.hv-head')].find((h) => h.getBoundingClientRect().height > 0);
    if (!head) return null;
    const vis = (e: Element) => {
      const r = e.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden';
    };
    const nameOf = (e: HTMLElement) => (e.getAttribute('aria-label') ?? e.textContent ?? '').trim();
    const controls = [...head.querySelectorAll<HTMLElement>('a, button, [role="button"], [role="link"]')].filter(vis).map((e) => ({
      tag: e.tagName,
      name: nameOf(e),
      title: e.getAttribute('title'),
      href: e.getAttribute('href'),
      icons: [...e.querySelectorAll('svg[data-icon]')].map((s) => s.getAttribute('data-icon')),
      outside: e.getBoundingClientRect().right > window.innerWidth + 0.5 || e.getBoundingClientRect().left < -0.5,
    }));
    const store: string[] = [];
    for (const c of controls)
      if (/Cửa hàng/i.test(c.name) || /Cửa hàng/i.test(c.title ?? '') || /\/tu-hoc\/cua-hang/.test(c.href ?? '') || c.icons.includes('cart'))
        store.push(`${c.tag} "${c.name}" title=${c.title} href=${c.href} icons=[${c.icons.join(',')}]`);
    for (const e of head.querySelectorAll('svg[data-icon="cart"], [class*="cart"], [data-store-opener], a[href*="/tu-hoc/cua-hang"]'))
      store.push(`${e.tagName} class=${e.getAttribute('class')} icon=${e.getAttribute('data-icon')} href=${e.getAttribute('href')}`);
    if (/Cửa hàng/i.test(head.innerText)) store.push(`chữ "Cửa hàng" trên thanh: ${head.innerText.replace(/\s+/g, ' ').trim()}`);
    const shellLinks = [...document.querySelectorAll<HTMLElement>('a[href*="/tu-hoc/cua-hang"]')].filter(vis).map((e) => `${nameOf(e)} ${e.getAttribute('href')}`);
    const title = head.querySelector<HTMLElement>('h1');
    const tr = title?.getBoundingClientRect();
    return {
      controls,
      store: [...new Set(store)],
      shellLinks,
      title: { text: title?.textContent?.trim() ?? '', visible: !!tr && tr.width > 0 && tr.height > 0 && tr.left >= -0.5 && tr.right <= window.innerWidth + 0.5 },
      outside: controls.filter((c) => c.outside).map((c) => c.name),
      overflow: document.scrollingElement!.scrollWidth - document.scrollingElement!.clientWidth,
    };
  });
}
/** V26-105: opens S24 the way an HV does now — S26, a mouse click on the "Cửa hàng" building (the chibi walks, then it opens). */
export async function storeFromMap(page: Page) {
  await openMap(page);
  await clickBuilding(page, 'store');
  await expect(page).toHaveURL(/\/tu-hoc\/cua-hang$/, { timeout: 60_000 });
}
/** 011 "Nhân vật của tôi" → "Đến Cửa hàng": the address every 100 ms until the chibi stands at the Store's door (V26-105). */
export async function walkToStoreFromWardrobe(page: Page) {
  await quietMap(page);
  await page.goto('/hv/ho-so');
  await page.getByRole('button', { name: 'Nhân vật của tôi' }).click();
  const urls: string[] = [];
  const timer = setInterval(() => urls.push(new URL(page.url()).pathname), 100);
  try {
    await page.getByRole('dialog', { name: 'Nhân vật của tôi' }).getByRole('button', { name: 'Đến Cửa hàng' }).click();
    await expect(page).toHaveURL(new RegExp(`${MAP}$`), { timeout: 20_000 });
    let walked = false;
    let last: any = null;
    await expect
      .poll(
        async () => {
          const v = await village(page).catch(() => ({}));
          if (v.player?.walking) walked = true;
          const d = v.doors?.store as number[] | undefined;
          last = { player: v.player, door: d, goal: v.goal, guide: v.guide };
          return !!d && !!v.player && !v.player.walking && Math.hypot(v.player.x - d[0]!, v.player.z - d[1]!) < 0.5;
        },
        { timeout: 90_000, intervals: [100] },
      )
      .toBe(true);
    await page.waitForTimeout(1500); // at the door nothing opens (019 AC-17.4)
    return { urls: [...new Set(urls)], walked, last, finalUrl: new URL(page.url()).pathname };
  } finally {
    clearInterval(timer);
  }
}

/** S24 full-window: no tab bar / sidebar / HV header / cart; "Quay lại" at the top left. */
export async function expectFullWindowStore(page: Page) {
  await expect(page).toHaveURL(/\/tu-hoc\/cua-hang$/);
  await expect(page.getByRole('heading', { name: 'Cửa hàng' })).toBeVisible({ timeout: 20_000 });
  const back = page.getByRole('button', { name: 'Quay lại' }).or(page.getByRole('link', { name: 'Quay lại' })).first();
  await expect(back).toBeVisible();
  const b = (await back.boundingBox())!;
  const vp = page.viewportSize()!;
  expect(b.x).toBeLessThan(vp.width / 3);
  expect(b.y).toBeLessThan(120);
  await expect(page.getByRole('navigation', { name: 'Thanh tab' })).toHaveCount(0);
  await expect(page.locator('aside, nav.sidebar, [class*="sidebar"]').filter({ visible: true })).toHaveCount(0);
  await expect(page.locator('header.hv-head, .hv-brand, .hv-me').filter({ visible: true })).toHaveCount(0);
  expect(await headerLayout(page)).toBeNull();
  await expect(page.locator('svg[data-icon="cart"]').filter({ visible: true })).toHaveCount(0);
}
/* ---------- 018 / 021 / 023 / 024 activities through their APIs (V26-95 cases) ---------- */

/** 018: bets `bet` xu at HSK 1 and answers every question right (dev answer key) until the round is settled. */
export async function quizWin(page: Page, bet = 10) {
  const r = await api(page, 'POST', '/api/game/quiz/rounds', { level: 1, bet, sound: false, requestId: rid() });
  let v: any = null;
  for (let k = 0; k < 25; k++) {
    const cur = await api(page, 'GET', '/api/dev/game/quiz/current');
    if (cur.status !== 'active') break;
    const q = cur.questions[cur.current];
    v = await api(page, 'POST', `/api/game/quiz/rounds/${r.roundId}/answers`, { i: cur.current, choice: q.correct });
    if (v.status === 'active') await api(page, 'POST', `/api/game/quiz/rounds/${r.roundId}/next`, { sound: false });
    else break;
  }
  return { roundId: r.roundId as string, last: v };
}
/** 023: presets today's three missions (dev), returns today's view. */
export async function presetMissions(page: Page, ids: [string, string, string], progress?: [number, number, number]) {
  return api(page, 'POST', '/api/dev/missions', { ids, ...(progress ? { progress } : {}), boxSeen: true });
}
export async function claimMission(page: Page, slot: 'easy' | 'medium' | 'hard' | 'bonus') {
  const day = (await api(page, 'GET', '/api/missions/today')).day;
  return call(page, 'POST', '/api/missions/claims', { day, slot });
}

/* ---------- V26-96 / V26-99: 3D error screen ---------- */

export const ERROR_LINE = 'Thiết bị hoặc kết nối mạng của bạn chưa hiển thị được phần này. Hãy kiểm tra kết nối rồi mở lại sau.';
/** The 3D error screen (skeleton, title, line, "Về trang chủ"; no "Thử lại"). */
export async function expectScene3dError(page: Page, timeout = 30_000) {
  const err = page.locator('[data-scene3d="error"]');
  await expect(err).toBeVisible({ timeout });
  await expect(err.getByText('Không tải được hình 3D')).toBeVisible();
  await expect(err.getByText(ERROR_LINE)).toBeVisible();
  await expect(err.getByRole('button', { name: 'Về trang chủ' }).or(err.getByRole('link', { name: 'Về trang chủ' }))).toBeVisible();
  await expect(page.getByRole('button', { name: 'Thử lại' })).toHaveCount(0);
  return err;
}
/** The WEBGL_lose_context extension of the first canvas under `sel`, kept on window.__qaLose for restoreContext(). */
export async function loseContext(page: Page, sel: string) {
  await page.locator(`${sel} canvas`).first().evaluate((c: HTMLCanvasElement) => {
    const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext | null;
    const ext = gl?.getExtension('WEBGL_lose_context');
    if (!ext) throw new Error('no WEBGL_lose_context');
    (window as unknown as { __qaLose: unknown }).__qaLose = ext;
    ext.loseContext();
  });
}
export async function restoreContext(page: Page) {
  await page.evaluate(() => (window as unknown as { __qaLose: { restoreContext(): void } }).__qaLose.restoreContext());
}
/** Marks the tab as already reloaded once for a failed chunk (V26-99), so the error screen shows without a reload. */
export async function presetChunkReload(page: Page) {
  await page.addInitScript(() => {
    try {
      sessionStorage.setItem('sat.chunkReload', '1');
    } catch {
      /* ignore */
    }
  });
}

/** One 3D run through the API: start, move the server clock 41 s on, result with activeMs 40 000 and `right` (≤ 2) right answers. */
export async function api3dRun(page: Page, o: { coins?: number; right?: number; answers?: number; submissionId?: string } = {}) {
  const r = await api(page, 'POST', '/api/game/runs', { level: 1, sound: false });
  await api(page, 'POST', '/api/dev/clock', { advanceMs: 41_000 });
  const n = o.answers ?? o.right ?? 2;
  const body = {
    submissionId: o.submissionId ?? crypto.randomUUID(),
    endedAt: new Date(Date.parse(r.startedAt) + 40_000).toISOString(),
    activeMs: 40_000,
    coins: o.coins ?? 0,
    distance: 300,
    endReason: 'ended',
    answers: Array.from({ length: n }, (_, i) => ({ i, choice: i < (o.right ?? n) ? r.questions[i].correct : (r.questions[i].correct + 1) % 3 })),
  };
  const res = await call(page, 'POST', `/api/game/runs/${r.runId}/result`, body);
  return { run: r, body, res };
}

/** V26-96: a short 3D run (≈ 1 s of running) ended through "Tạm dừng" > "Kết thúc lượt"; returns the start response. */
export async function shortRun(page: Page, o: { lobby?: boolean; runMs?: number } = {}) {
  const run = await start3d(page, { lobby: o.lobby });
  await page.clock.runFor(o.runMs ?? 1000);
  await endRun3d(page);
  return run;
}
/** A short real-time 3D run through the API (≈ 1 s, 2 coins), no server-clock change. */
export async function apiQuick3d(page: Page) {
  const r = await api(page, 'POST', '/api/game/runs', { level: 1, sound: false });
  await page.waitForTimeout(1200);
  return call(page, 'POST', `/api/game/runs/${r.runId}/result`, {
    submissionId: crypto.randomUUID(), endedAt: new Date(Date.parse(r.startedAt) + 1000).toISOString(), activeMs: 1000, coins: 2, distance: 8, endReason: 'ended', answers: [],
  });
}
