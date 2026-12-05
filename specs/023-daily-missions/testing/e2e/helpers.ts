/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API / data-attribute JSON */
// Shared steps of the 023 QA scripts, set up as test-cases.md "Dữ liệu và tài khoản dùng chung" says. Not a test file.
// House style of specs/022-*/testing/e2e/helpers.ts, but the server port follows SAT_QA_PORT (playwright.modules.config.ts)
// so several QA runs can replay side by side.
import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { type Browser, type BrowserContext, type Page, chromium, expect } from '@playwright/test';

export const PORT = Number(process.env['SAT_QA_PORT'] ?? 4173);
export const ORIGIN = `http://127.0.0.1:${PORT}`;
export const DESKTOP = { width: 1280, height: 800 };
export const PHONE = { width: 390, height: 844 };

export const MAP = '/giai-tri';
export const TOPIC = (t: string) => `/giai-tri/giao-tiep/${t}`;

export const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
export const runId = () => crypto.randomUUID();
export const reqId = () => crypto.randomUUID();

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
/** Pages run in a Chromium on the machine's GPU (as 022 / 024 QA): SwiftShader would draw S26 / S31 at a few fps. */
async function deviceBrowser(fallback: Browser): Promise<Browser> {
  if (process.env.QA_SWIFTSHADER) return fallback;
  gpu ??= await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  return gpu;
}

export interface HvOptions {
  viewport?: { width: number; height: number };
  /** Bản 2D: WebGL disabled by an init script. */
  noWebGL?: boolean;
  reducedMotion?: 'reduce' | 'no-preference';
  forcedColors?: 'active' | 'none';
  /** Media features Playwright cannot emulate natively (prefers-reduced-transparency, prefers-contrast). */
  media?: { reducedTransparency?: boolean; contrastMore?: boolean };
  /** For axe-core from the CDN (the app's CSP allows only its own scripts). */
  bypassCSP?: boolean;
}

export async function newPage(browser: Browser, o: HvOptions = {}) {
  const ctx = await (await deviceBrowser(browser)).newContext({
    viewport: o.viewport ?? DESKTOP,
    baseURL: ORIGIN,
    reducedMotion: o.reducedMotion,
    forcedColors: o.forcedColors,
    bypassCSP: o.bypassCSP,
  });
  opened.push(ctx);
  if (o.noWebGL)
    await ctx.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext;
      (HTMLCanvasElement.prototype as any).getContext = function (this: HTMLCanvasElement, kind: string, ...rest: any[]) {
        if (String(kind).startsWith('webgl')) return null;
        return (orig as any).call(this, kind, ...rest);
      };
    });
  const page = await ctx.newPage();
  if (o.media?.reducedTransparency || o.media?.contrastMore) {
    const cdp = await ctx.newCDPSession(page);
    const features = [
      ...(o.media.reducedTransparency ? [{ name: 'prefers-reduced-transparency', value: 'reduce' }] : []),
      ...(o.media.contrastMore ? [{ name: 'prefers-contrast', value: 'more' }] : []),
    ];
    await cdp.send('Emulation.setEmulatedMedia', { features });
  }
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
export async function gvPage(browser: Browser, o: HvOptions = {}) {
  const { ctx, page } = await newPage(browser, { viewport: DESKTOP, ...o });
  await api(page, 'POST', '/api/dev/session', { role: 'GV' }, 201);
  return { ctx, page };
}

/** A brand-new activated HV of the seeded workspace (clean missions). */
export async function newHv(browser: Browser, o: HvOptions = {}) {
  const gv = await newPage(browser, { viewport: DESKTOP });
  await api(gv.page, 'POST', '/api/dev/session', { role: 'GV' }, 201);
  const name = `HV QA ${uid()}`;
  const s = await api<{ id: string }>(gv.page, 'POST', '/api/students', { displayName: name, email: `hv+${uid()}@sat.dev` });
  await api(gv.page, 'POST', `/api/students/${s.id}/activate`);
  await gv.ctx.close();
  const { ctx, page } = await newPage(browser, o);
  await api(page, 'POST', '/api/dev/session', { role: 'HV', userId: s.id }, 201);
  return { ctx, page, id: s.id, name };
}

/** A second device of the same HV: copies the session cookie into a new context. */
export async function sameHvOtherDevice(browser: Browser, from: BrowserContext, o: HvOptions = {}) {
  const { ctx, page } = await newPage(browser, o);
  await ctx.addCookies(await from.cookies());
  return { ctx, page };
}

/* ---------- wallet, clock ---------- */

export async function wallet(page: Page, balance: number, earnedToday?: number) {
  return api(page, 'POST', '/api/dev/game/wallet', { balance, ...(earnedToday !== undefined ? { earnedToday } : {}) });
}
export async function balanceOf(page: Page): Promise<number> {
  return (await api(page, 'GET', '/api/game')).wallet.balance;
}
export async function serverNow(page: Page): Promise<number> {
  return new Date((await api(page, 'POST', '/api/dev/clock', { advanceMs: 0 })).now).getTime();
}
/** Moves the server clock to VN time `hh:mm:ss` of the current VN day (or of the next one when `nextDay`). */
export async function clockToVn(page: Page, hms: string, nextDay = false) {
  const now = await serverNow(page);
  const vn = new Date(now + 7 * 3600_000);
  const [h, m, s] = hms.split(':').map(Number);
  const target = Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + (nextDay ? 1 : 0), h!, m!, s ?? 0) - 7 * 3600_000;
  return api(page, 'POST', '/api/dev/clock', { advanceMs: target - now });
}
/** Past the next 00:00 VN (+ `afterMs`). */
export async function pastMidnight(page: Page, afterMs = 60_000) {
  const now = await serverNow(page);
  const vn = new Date(now + 7 * 3600_000);
  const next = Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + 1) - 7 * 3600_000;
  return api(page, 'POST', '/api/dev/clock', { advanceMs: next - now + afterMs });
}
export async function resetClock(page: Page) {
  await call(page, 'DELETE', '/api/dev/clock');
}

/* ---------- 023 missions ---------- */

/** Presets today's 3 missions of the signed-in HV (dev only). */
export async function preset(page: Page, ids: [string, string, string], progress?: [number, number, number], boxSeen = true) {
  return api(page, 'POST', '/api/dev/missions', { ids, ...(progress ? { progress } : {}), boxSeen });
}
export async function today(page: Page): Promise<any> {
  return api(page, 'GET', '/api/missions/today');
}
export async function mission(page: Page, id: string): Promise<any> {
  const t = await today(page);
  const m = t.missions.find((x: any) => x.id === id);
  expect(m, `${id} in ${JSON.stringify(t.missions)}`).toBeTruthy();
  return m;
}
export async function claim(page: Page, slot: string, day?: string) {
  const d = day ?? (await today(page)).day;
  return call(page, 'POST', '/api/missions/claims', { day: d, slot });
}

/* ---------- activities through the API ---------- */

/** One "Chế độ đơn giản" run: `n` answers (≥ 1,5 s apart, as a person), then the result. Returns the result body. */
export async function simpleRun(page: Page, n: number, opts: { right?: number; level?: number; beforeResult?: () => Promise<void> } = {}) {
  const run = await api(page, 'POST', '/api/game/runs', { mode: 'simple', level: opts.level ?? 1, sound: false });
  const right = opts.right ?? n;
  const t0 = Date.now();
  for (let i = 0; i < n; i++) {
    await page.waitForTimeout(1600);
    // the answer key is only revealed after grading: answer 0, the grade tells right / wrong (right count is best effort)
    await api(page, 'POST', `/api/game/runs/${run.runId}/answers`, { i, choice: i < right ? 0 : 1, answerId: reqId() });
  }
  if (opts.beforeResult) await opts.beforeResult();
  const r = await call(page, 'POST', `/api/game/runs/${run.runId}/result`, {
    submissionId: reqId(),
    endedAt: new Date().toISOString(),
    activeMs: Math.max(0, Date.now() - t0 - 200),
    coins: 0,
    distance: null,
    endReason: 'simpleDone',
    answers: [],
  });
  return { run, result: r };
}

/** 018: bets `bet` xu at HSK 1 and returns the round id. */
export async function quizBet(page: Page, bet = 10) {
  const r = await api(page, 'POST', '/api/game/quiz/rounds', { level: 1, bet, sound: false, requestId: reqId() });
  return r.roundId as string;
}
/** Answers the current 018 question right / wrong and moves on to the next one. Returns the round view after answering. */
export async function quizAnswer(page: Page, roundId: string, right: boolean) {
  const cur = await api(page, 'GET', '/api/dev/game/quiz/current');
  const i = cur.current as number;
  const q = cur.questions[i];
  const choice = right ? q.correct : (q.correct + 1) % 4;
  const v = await api(page, 'POST', `/api/game/quiz/rounds/${roundId}/answers`, { i, choice });
  if (v.status === 'active') await api(page, 'POST', `/api/game/quiz/rounds/${roundId}/next`, { sound: false });
  return v;
}

export async function pray(page: Page, text = 'Cầu cho kỳ thi HSK thuận lợi') {
  return call(page, 'POST', '/api/temple/prayers', { requestId: reqId(), text });
}
export async function offer(page: Page, amount: number) {
  return call(page, 'POST', '/api/temple/offerings', { requestId: reqId(), amount });
}
export async function buyLucky(page: Page, numbers: number[], requestId = reqId()) {
  const l = await api(page, 'GET', '/api/lucky');
  const day = l.open.day as string;
  return { day, l, r: await call(page, 'POST', '/api/lucky/tickets', { day, numbers, requestId }) };
}
/** Records stages from..k of a story run through the API. */
export async function stagesViaApi(page: Page, topic: string | null, k: number, from = 1, id = runId()) {
  for (let s = from; s <= k; s++)
    await api(page, 'POST', '/api/conversation/story/stages', { ...(topic ? { topic } : {}), runId: id, stage: s, mistakes: 0 });
  return id;
}

/* ---------- S26 ---------- */

/** Opens S26, dismissing 020's rules box; `keepBox` leaves the daily box "Nhiệm vụ hôm nay" open. */
const rulesDone = new WeakSet<BrowserContext>();
export async function openMap(page: Page, o: { keepBox?: boolean } = {}) {
  await page.goto(MAP);
  await expect(page.locator('[data-village]').first()).toBeAttached({ timeout: 30_000 });
  if (!rulesDone.has(page.context())) {
    const ok = page.getByRole('button', { name: 'Tôi đã hiểu' });
    await ok.waitFor({ timeout: 6000 }).then(() => ok.click()).catch(() => undefined);
    rulesDone.add(page.context());
  }
  if (!o.keepBox) {
    // the daily box shows once a day while neither it nor the panel was seen: wait for it and close it with "Để sau"
    const t = await call(page, 'GET', '/api/missions/today');
    if (t.status === 200 && !t.body.boxSeen && !t.body.panelSeen) {
      const box = page.getByRole('dialog', { name: 'Nhiệm vụ hôm nay' });
      await box.waitFor({ timeout: 10_000 }).catch(() => undefined);
      if (await box.isVisible().catch(() => false)) await box.getByRole('button', { name: 'Để sau' }).click();
    }
  }
}
export async function village(page: Page): Promise<any> {
  const raw = await page.locator('[data-village]').first().getAttribute('data-village');
  return JSON.parse(raw ?? '{}');
}
export const missionsButton = (page: Page) => page.getByRole('button', { name: /^Nhiệm vụ/ });
export async function openPanel(page: Page) {
  const panel = page.getByRole('dialog', { name: 'Nhiệm vụ hằng ngày' });
  if (!(await panel.isVisible().catch(() => false))) await missionsButton(page).click();
  await expect(panel).toBeVisible();
  await expect(panel.locator('.mission-row').first()).toBeVisible();
  return panel;
}
export const row = (page: Page, id: string) => page.locator(`[data-mission="${id}"]`);
export const notice = (page: Page) => page.locator('.mission-notice__text');

/** Computed alpha of a CSS colour string. */
export function alphaOf(color: string): number {
  const m = color.match(/rgba?\(([^)]+)\)/);
  if (!m) return 1;
  const parts = m[1]!.split(/[ ,/]+/).filter(Boolean);
  return parts.length >= 4 ? Number(parts[3]) : 1;
}

/* ---------- S31 ---------- */

export async function story(page: Page): Promise<any> {
  const raw = await page.locator('[data-screen="S31"][data-story]').getAttribute('data-story');
  return JSON.parse(raw ?? '{}');
}
export async function waitPhase(page: Page, phases: string[], timeout = 30_000) {
  await expect.poll(async () => (await story(page).catch(() => ({}))).phase, { timeout }).toMatch(new RegExp(`^(${phases.join('|')})$`));
}
export async function openTopic(page: Page, topic: string) {
  await page.goto(TOPIC(topic));
  await expect(page.locator('[data-screen="S31"]')).toBeVisible({ timeout: 30_000 });
  await waitPhase(page, ['await', 'stage', 'finished', 'review']);
}
/** Talks to the marked character and answers every turn right until the stage ends. */
export async function playStage(page: Page) {
  await waitPhase(page, ['await', 'stage'], 60_000);
  const s = (await story(page)).stage as number;
  if ((await story(page)).phase === 'await') {
    await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
    await waitPhase(page, ['stage'], 30_000);
  }
  for (let i = 0; i < 200; i++) {
    const st = await story(page);
    if (st.phase !== 'stage' || st.stage !== s) break;
    if (await page.getByText(new RegExp(`^Đã xong chặng ${s}/`)).isVisible().catch(() => false)) break;
    if (await page.getByRole('button', { name: 'Xem tổng kết' }).isVisible().catch(() => false)) break;
    const right = page.locator('.conv-option[data-right="true"][data-state="open"]').first();
    if (await right.isVisible().catch(() => false)) {
      await right.click();
      await page.waitForTimeout(150);
    } else await page.waitForTimeout(250);
  }
  return s;
}
export async function afterInterlude(page: Page, timeout = 60_000) {
  await waitPhase(page, ['await', 'finished', 'review'], timeout);
}

/* ---------- workspace B ---------- */

/** A second GV signs up at A02 (throttles cleared first) → its own workspace (no self-study vocabulary). */
export async function newWorkspace(browser: Browser) {
  const { ctx, page } = await newPage(browser, { viewport: DESKTOP });
  await call(page, 'DELETE', '/api/dev/throttles');
  const pw = 'GiaoVienB2026';
  await api(page, 'POST', '/api/auth/register', { displayName: `GV B ${uid()}`, email: `gvb+${uid()}@sat.dev`, password: pw, passwordConfirm: pw }, 201);
  return { ctx, page };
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

/** Topics 1 – 9 of the V26-89 "Chủ đề" slot and their stage counts. */
export const TOPIC_STAGES: Record<string, number> = {
  'nha-hang': 5, 'khach-san': 5, 'sieu-thi-cho': 3, 'tra-sua-ca-phe': 3, 'di-lai': 3, 'benh-vien': 3, 'ngan-hang-buu-dien': 3, 'ga-tau-san-bay': 3, 'san-bay': 4,
};
/** Ids of the pool before V26-89 (never drawn any more). */
export const OLD_IDS = /^(bridge|gazebo|try-on|run-10|run-20|quiz-5|restaurant.*|street-.*)$/;

const HERE = dirname(fileURLToPath(import.meta.url));
/** Runs packages/shared/src/missions.test.ts through the toolchain and returns the verbose lines. */
export function missionsUnitTests(): { status: number | null; out: string; lines: string[] } {
  const root = join(HERE, '..', '..', '..', '..');
  const r = spawnSync(process.execPath, ['.sdd/scripts/sdd.mjs', 'run', 'test', '--', 'packages/shared/src/missions.test.ts', '--reporter=verbose'], {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, NODE_OPTIONS: `--require ${process.env.SAT_NODE20_SHIM ?? 'C:/Users/CanhLN/.sat/node20-shim.cjs'}` },
    maxBuffer: 64 * 1024 * 1024,
  });
  const out = `${r.stdout}\n${r.stderr}`;
  return { status: r.status, out, lines: out.split('\n') };
}


/* ---------- S32 (024 QA helpers: page-only steps, no API calls, so their fixed port does not matter) ---------- */
export { enterHall, offerBox, openOffering, openTemple, sitOn } from '../../../024-temple-prayers-and-offerings/testing/e2e/helpers';
import { enterHall as _enterHall, offerBox as _offerBox, openOffering as _openOffering, openTemple as _openTemple, sitOn as _sitOn } from '../../../024-temple-prayers-and-offerings/testing/e2e/helpers';

/** S32: into the hall, kneel on cushion `cushion`, give `amount` (a quick amount) through "Cúng dường" → "Xác nhận". */
export async function offerOnS32(page: Page, amount = 10, cushion = 9) {
  await _openTemple(page);
  await _enterHall(page);
  await _sitOn(page, cushion);
  await _openOffering(page);
  const box = _offerBox(page);
  await box.getByRole('button', { name: `${amount} xu`, exact: true }).click();
  await box.getByRole('button', { name: `Cúng dường ${amount} xu` }).click();
  await page.getByRole('alertdialog', { name: 'Xác nhận cúng dường' }).getByRole('button', { name: 'Xác nhận' }).click();
}
/** "Chỉ đường" → (group →) row. */
export async function guide(page: Page, ...path: string[]) {
  await page.getByRole('button', { name: 'Chỉ đường' }).click();
  for (const name of path) await page.getByRole('menuitem', { name, exact: true }).first().click();
}
/** Waits until the chibi on S26 has started and then finished a walk. */
export async function waitWalk(page: Page, timeout = 60_000) {
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 10_000 }).toBe(true);
  await expect.poll(async () => (await village(page)).player.walking, { timeout }).toBe(false);
}
export const badge = (page: Page) => page.locator('.missions-button__badge');
/** Map distance (m) between the chibi and the door of building `item` on S26. */
export async function toDoor(page: Page, item: string): Promise<number> {
  const v = await village(page);
  const d = v.doors?.[item];
  if (!d) throw new Error(`no door "${item}" in data-village.doors: ${Object.keys(v.doors ?? {}).join(',')}`);
  return Math.hypot(v.player.x - d[0], v.player.z - d[1]);
}
/** Waits until the chibi stands still within `max` m of the door of `item`. */
export async function arriveAt(page: Page, item: string, timeout = 90_000, max = 2) {
  await expect.poll(async () => toDoor(page, item), { timeout }).toBeLessThan(max);
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 8000 }).toBe(false);
}

/* ---------- activities through their screens ---------- */

/** S27 runner lobby → "Chế độ đơn giản" → "Vào chơi" → S23: answers `n` questions (≥ 1,5 s apart), then "Kết thúc lượt". */
export async function simpleRunUi(page: Page, n = 1) {
  await page.goto('/giai-tri/chay-cung-chibi');
  await page.getByRole('radio', { name: 'Chế độ đơn giản' }).check({ timeout: 30_000 });
  await page.getByRole('button', { name: 'Vào chơi' }).click();
  const options = page.getByRole('group', { name: 'Đáp án' }).getByRole('button');
  for (let i = 0; i < n; i++) {
    await expect(options.first()).toBeEnabled({ timeout: 30_000 });
    await page.waitForTimeout(1800);
    await options.first().click();
    await expect(page.locator('.simple-run__feedback')).not.toBeEmpty({ timeout: 10_000 });
    if (i < n - 1) await page.getByRole('button', { name: /^Câu tiếp/ }).click();
  }
  await page.getByRole('button', { name: 'Kết thúc lượt' }).click();
}
/** S28: the rules box once, number `n`, "Mua", "Xác nhận mua". */
export async function buyLuckyUi(page: Page, n: number) {
  await page.goto('/giai-tri/so-may-man');
  const ok = page.getByRole('button', { name: 'Tôi đã hiểu' });
  await ok.waitFor({ timeout: 5000 }).then(() => ok.click()).catch(() => undefined);
  await page.getByRole('gridcell', { name: new RegExp(`^Số ${n},`) }).first().click();
  await page.getByRole('button', { name: 'Mua', exact: true }).click();
  await page.getByRole('dialog', { name: 'Xác nhận mua số' }).or(page.getByRole('alertdialog', { name: 'Xác nhận mua số' })).getByRole('button', { name: 'Xác nhận mua' }).click();
}
/** S25 with an open round (bet through the API): answers the current question right / wrong by clicking its option. */
export async function quizAnswerUi(page: Page, right: boolean) {
  const cur = await api(page, 'GET', '/api/dev/game/quiz/current');
  const q = cur.questions[cur.current];
  const k = right ? q.correct : (q.correct + 1) % 4;
  await page.getByRole('group', { name: 'Đáp án' }).getByRole('button', { name: new RegExp(`^Đáp án ${'ABCD'[k]}:`) }).click();
}

