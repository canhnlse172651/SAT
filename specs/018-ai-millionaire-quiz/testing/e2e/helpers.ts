/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API / data-attribute JSON */
// Shared steps of the 018 QA scripts (S25 "AI là triệu phú", S26 / S27 entry of 019), set up as test-cases.md
// "Dữ liệu và tài khoản dùng chung" says. Not a test file. Port-aware (SAT_QA_PORT), after specs/017-*/testing/e2e/helpers.ts.
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { type Browser, type BrowserContext, type Page, chromium, expect } from '@playwright/test';

export const PORT = Number(process.env['SAT_QA_PORT'] ?? 4173);
export const ORIGIN = `http://127.0.0.1:${PORT}`;
export const DESKTOP = { width: 1280, height: 800 };
export const PHONE = { width: 390, height: 844 };
export const MAP = '/giai-tri';
export const LOBBY = '/giai-tri/ai-la-trieu-phu';
export const S25 = '/tu-hoc/tro-choi/ai-la-trieu-phu';
export const NOT_FOUND_TEXT = 'Không tìm thấy nội dung bạn yêu cầu.';
export const LETTERS = ['A', 'B', 'C', 'D'];

export const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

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
  bypassCSP?: boolean;
}
export async function newPage(o: HvOptions = {}) {
  const b = o.noWebGL ? await deviceBrowser(['--disable-webgl', '--disable-3d-apis']) : await deviceBrowser();
  const ctx = await b.newContext({
    viewport: o.viewport ?? PHONE,
    baseURL: ORIGIN,
    reducedMotion: o.reducedMotion ? 'reduce' : 'no-preference',
    bypassCSP: o.bypassCSP,
  });
  opened.push(ctx);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  return { ctx, page };
}
/** A second page of the same account: another tab (same context) or another browser (cookies copied). */
export async function samePerson(from: BrowserContext, o: HvOptions & { sameContext?: boolean } = {}) {
  if (o.sameContext) return { ctx: from, page: await from.newPage() };
  const { ctx, page } = await newPage(o);
  await ctx.addCookies(await from.cookies());
  return { ctx, page };
}
export async function gv(o: HvOptions = {}) {
  const { ctx, page } = await newPage({ viewport: DESKTOP, ...o });
  await api(page, 'POST', '/api/dev/session', { role: 'GV' }, 201);
  return { ctx, page };
}
/** A second GV (own workspace) signed up through A02's API. */
export async function newWorkspace() {
  const { ctx, page } = await newPage({ viewport: DESKTOP });
  await call(page, 'DELETE', '/api/dev/throttles');
  const s = await api<{ workspace: { id: string } }>(page, 'POST', '/api/auth/register', {
    displayName: 'Cô Bình',
    email: `gvqa+${uid()}@sat.dev`,
    password: 'Binh2026x',
    passwordConfirm: 'Binh2026x',
  });
  return { ctx, page, workspaceId: s.workspace.id };
}
export async function hvOf(gvPage: Page, o: HvOptions = {}) {
  const name = `HV QA ${uid()}`;
  const email = `hv+${uid()}@sat.dev`;
  const s = await api<{ id: string }>(gvPage, 'POST', '/api/students', { displayName: name, email });
  await api(gvPage, 'POST', `/api/students/${s.id}/activate`);
  const { ctx, page } = await newPage(o);
  await api(page, 'POST', '/api/dev/session', { role: 'HV', userId: s.id }, 201);
  return { ctx, page, id: s.id, name, email };
}
export type Hv = Awaited<ReturnType<typeof hvOf>> & { gvPage: Page };
/** The random password of the activation e-mail (dev outbox). */
export async function passwordOf(page: Page, email: string): Promise<string> {
  let text = '';
  let m: RegExpMatchArray | null = null;
  for (let k = 0; k < 40 && !m; k++) {
    const o = await api(page, 'GET', `/api/dev/outbox?to=${encodeURIComponent(email)}`);
    text = o.emails.map((e: any) => `${e.text ?? ''}\n${e.html ?? ''}`).join('\n');
    m = text.match(/Mật khẩu:?\s*(?:<[^>]+>\s*)*([^\s<]+)/);
    if (!m) await page.waitForTimeout(500);
  }
  expect(m, `password in ${text.slice(0, 400)}`).toBeTruthy();
  return m![1]!;
}
/** Signs in on A01 like a user. */
export async function signInA01(page: Page, email: string, password: string) {
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Mật khẩu', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
}
/**
 * "HV mới" in a workspace of its own (vocabulary is per workspace, so cases that change it never touch another case):
 * VOC30 unless `vocab: false`, wallet W(balance) when given.
 */
export async function newHv(o: HvOptions & { vocab?: boolean; balance?: number } = {}): Promise<Hv> {
  const w = await newWorkspace();
  if (o.vocab !== false) await voc30(w.page);
  const h = await hvOf(w.page, o);
  if (o.balance !== undefined) await setWallet(h.page, o.balance);
  return { ...h, gvPage: w.page };
}

/* ---------- preconditions ---------- */

export async function voc30(page: Page) {
  return api(page, 'POST', '/api/dev/game/vocabulary', { preset: 'sample', replace: true });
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
const HAN = '甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥金木水火土日月星山川风云雨雪花草竹石'.split('');
const PY = ['jiǎ', 'yǐ', 'bǐng', 'dīng', 'wù', 'jǐ', 'gēng', 'xīn', 'rén', 'guǐ', 'zǐ', 'chǒu', 'yín', 'mǎo', 'chén', 'sì', 'wǔ', 'wèi', 'shēn', 'yǒu', 'xū', 'hài', 'jīn', 'mù', 'shuǐ', 'huǒ', 'tǔ', 'rì', 'yuè', 'xīng', 'shān', 'chuān', 'fēng', 'yún', 'yǔ', 'xuě', 'huā', 'cǎo', 'zhú', 'shí'];
/** n distinct made-up words of one level (unique hanzi and pinyin). */
export function makeWords(level: number | string, n: number, o: { audio?: boolean | ((i: number) => boolean); offset?: number; tag?: string } = {}): Word[] {
  const out: Word[] = [];
  for (let k = 0; k < n; k++) {
    const i = k + (o.offset ?? 0);
    out.push({
      level,
      hanzi: `${HAN[i % HAN.length]}${HAN[(i * 7 + 3) % HAN.length]}${o.tag ?? ''}${i >= 40 ? HAN[Math.floor(i / 40)] : ''}`,
      pinyin: `${PY[i % PY.length]}${PY[(i * 7 + 3) % PY.length]}${o.tag ?? ''}${'a'.repeat(Math.floor(i / 40))}`,
      meaning: `nghĩa ${o.tag ?? ''}${level}-${i}`,
      audio: typeof o.audio === 'function' ? o.audio(k) : o.audio,
    });
  }
  return out;
}
/** The dev preset (VOC30) of `apps/api/src/modules/game/vocabulary.port.ts`. */
export function voc30Words(): Word[] {
  const src = readFileSync(join(process.cwd(), 'apps', 'api', 'src', 'modules', 'game', 'vocabulary.port.ts'), 'utf8');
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
/** Saves the HV's figure (011 "Nhân vật của tôi") through PUT /api/me/figure. */
export async function saveFigure(page: Page, change: Record<string, string>) {
  const cur = await api(page, 'GET', '/api/me/figure');
  const f = cur.figure ?? cur;
  const base = {
    base: 'male', skin: 'light', hair: 'bob', hairColor: 'black', hat: 'none', top: 'tee', bottom: 'shorts', outfit: 'none',
    topColor: 'green', bottomColor: 'black', outfitColor: f?.outfitColor ?? 'red', accessory: 'none', shoes: 'sneakers',
  };
  return api(page, 'PUT', '/api/me/figure', { ...base, ...change });
}
export async function setWallet(page: Page, balance: number, extraFields: Record<string, unknown> = {}) {
  return api(page, 'POST', '/api/dev/game/wallet', { balance, ...extraFields });
}
export async function balanceOf(page: Page): Promise<number> {
  return (await api(page, 'GET', '/api/game/quiz')).balance;
}
export async function transactions(page: Page): Promise<any[]> {
  const t = await api(page, 'GET', '/api/game/transactions');
  return t.items ?? t;
}
export async function serverClock(page: Page, advanceMs: number) {
  await api(page, 'POST', '/api/dev/clock', { advanceMs });
}

/* ---------- API round ---------- */

export const reqId = () => crypto.randomUUID();
export async function apiBet(page: Page, bet: number, level: number | string = 1, sound = false) {
  return call(page, 'POST', '/api/game/quiz/rounds', { level, bet, sound, requestId: reqId() });
}
export async function key(page: Page): Promise<{ roundId: string; status: string; current: number; questions: { i: number; type: string; correct: number; hanzi: string }[] }> {
  return api(page, 'GET', '/api/dev/game/quiz/current');
}
const R = (id: string, a: string) => `/api/game/quiz/rounds/${id}/${a}`;
export const apiAnswer = (page: Page, id: string, i: number, choice: number | null) => call(page, 'POST', R(id, 'answers'), { i, choice });
export const apiNext = (page: Page, id: string, sound = false) => call(page, 'POST', R(id, 'next'), { sound });
export const apiSkip = (page: Page, id: string, i: number) => call(page, 'POST', R(id, 'skip'), { i });
export const apiFifty = (page: Page, id: string, i: number) => call(page, 'POST', R(id, 'fifty'), { i });
export const apiQuit = (page: Page, id: string) => call(page, 'POST', R(id, 'quit'), {});
export const apiStatus = async (page: Page) => (await api(page, 'GET', '/api/game/quiz/status')).open as boolean;
/** Answers question i through the API: right or wrong (by the dev key). */
export async function apiPlay(page: Page, id: string, i: number, right: boolean) {
  const k = await key(page);
  const c = k.questions[i]!.correct;
  return apiAnswer(page, id, i, right ? c : (c + 1) % 4);
}

/* ---------- S25 UI ---------- */

export async function quizState(page: Page): Promise<any> {
  const raw = await page.locator('[data-quiz-state]').first().getAttribute('data-quiz-state');
  return JSON.parse(raw ?? 'null');
}
export const mcBubble = (page: Page) => page.getByRole('status', { name: 'Lời MC' });
export const btn = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' });
export const stepChip = (page: Page) => page.locator('.quiz-chip', { hasText: /^Thể lệ · Bước/ });
export async function openS25(page: Page) {
  await page.goto(S25);
  await expect(page.locator('[data-quiz-state]')).toBeAttached({ timeout: 30_000 });
}
/** Opens S25 and goes through the 8 rules steps ("Tiếp" × 8) to "Đặt cược". */
export async function toBet(page: Page) {
  await openS25(page);
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  await rulesThrough(page);
  await expect(page.locator('.quiz-bet__balance').or(page.locator('.quiz-bet .err-msg, .quiz-bet [role="alert"], .quiz-bet .error-state'))).toBeVisible({ timeout: 15_000 }).catch(() => undefined);
}
/** "Tiếp" step by step from the shown rules step to "Đặt cược" (waits for each step, like a user reading). */
export async function rulesThrough(page: Page) {
  for (let k = 0; k < 9; k++) {
    const txt = (await stepChip(page).textContent({ timeout: 5000 }).catch(() => null)) ?? '';
    const m = txt.match(/Bước (\d)\/8/);
    if (!m) break;
    await btn(page, 'Tiếp').click();
    if (m[1] !== '8') await expect(stepChip(page)).toHaveText(`Thể lệ · Bước ${Number(m[1]) + 1}/8`);
  }
  await expect(page.getByRole('heading', { name: 'Đặt cược' })).toBeVisible();
}
export const betInput = (page: Page) => page.getByRole('textbox', { name: 'Số xu cược' });
export const levelSelect = (page: Page) => page.getByRole('combobox', { name: 'Cấp HSK' });
export const confirmDialog = (page: Page) => page.getByRole('alertdialog', { name: 'Xác nhận đặt cược' });
/** "Đặt cược b": level, amount, "Đặt cược" → "Xác nhận cược"; waits for question 1. */
export async function placeBet(page: Page, bet: number | string, level: string = '1') {
  await levelSelect(page).selectOption(level);
  await betInput(page).fill(String(bet));
  await btn(page, 'Đặt cược').click();
  await confirmDialog(page).getByRole('button', { name: 'Xác nhận cược' }).click();
  await expect(page.getByText('Câu 1/20')).toBeVisible({ timeout: 15_000 });
}
/** "vào bàn cược" + "Đặt cược b". */
export async function startRound(page: Page, bet: number | string = 10, level = '1') {
  await toBet(page);
  await placeBet(page, bet, level);
}
export const answerBtn = (page: Page, k: number) => page.getByRole('group', { name: 'Đáp án' }).locator('button').nth(k);
export const nextOrResult = (page: Page) => page.getByRole('button', { name: /^(Câu tiếp|Xem kết quả)$/ });
/** Answers the open question on S25 by clicking (right or wrong by the dev key, never a hidden option). */
export async function answerUi(page: Page, right: boolean): Promise<number> {
  const s = await quizState(page);
  const k = await key(page);
  const c = k.questions[s.i]!.correct;
  let choice = c;
  if (!right) {
    for (let d = 1; d < 4; d++) {
      const cand = (c + d) % 4;
      if (await answerBtn(page, cand).isEnabled()) {
        choice = cand;
        break;
      }
    }
  }
  await answerBtn(page, choice).click();
  await expect(nextOrResult(page)).toBeVisible({ timeout: 15_000 });
  return choice;
}
export async function nextUi(page: Page) {
  const s = await quizState(page);
  await btn(page, 'Câu tiếp').click();
  await expect.poll(async () => (await quizState(page)).i, { timeout: 15_000 }).toBe(s.i + 1);
  await expect(page.getByText(`Câu ${s.i + 2}/20`)).toBeVisible();
}
/**
 * Plays questions on S25 from the current one: per char r = right, w = wrong, s = "Bỏ qua câu hỏi"; "Câu tiếp" after each
 * except the last (or once the round ended).
 */
export async function playUi(page: Page, seq: string) {
  for (let n = 0; n < seq.length; n++) {
    const ch = seq[n]!;
    if (ch === 's') {
      await lifeline(page, 'skip');
      await expect(nextOrResult(page)).toBeVisible({ timeout: 15_000 });
    } else await answerUi(page, ch === 'r');
    if (n < seq.length - 1 && (await btn(page, 'Câu tiếp').isVisible())) await nextUi(page);
  }
}
/** Same through the API from question `from`: answers (r / w / s) then `next` (except after the last). */
export async function apiSeq(page: Page, id: string, from: number, seq: string) {
  const k = await key(page);
  let last: any = null;
  for (let n = 0; n < seq.length; n++) {
    const i = from + n;
    const c = k.questions[i]!.correct;
    const ch = seq[n]!;
    const r = ch === 's' ? await apiSkip(page, id, i) : await apiAnswer(page, id, i, ch === 'r' ? c : (c + 1) % 4);
    expect(r.status, JSON.stringify(r.body)).toBeLessThan(300);
    last = r.body;
    if (n < seq.length - 1 && last.status === 'active') last = (await apiNext(page, id)).body;
  }
  return last;
}
/** "Trợ giúp" → item `which` ("50:50" / "Bỏ qua câu hỏi"). */
export async function lifeline(page: Page, which: 'fifty' | 'skip') {
  await btn(page, 'Trợ giúp').click();
  const dlg = page.getByRole('dialog', { name: 'Trợ giúp' });
  await expect(dlg).toBeVisible();
  await dlg.locator(`button[data-lifeline="${which}"]`).click();
  await expect(dlg).toBeHidden();
}
/** "Dừng chơi" → confirm "Dừng chơi". */
export async function quitUi(page: Page) {
  await page.locator('.quiz-panel__foot').getByRole('button', { name: 'Dừng chơi' }).click();
  await page.getByRole('alertdialog', { name: 'Dừng chơi' }).getByRole('button', { name: 'Dừng chơi' }).click();
  await expect(page.getByRole('heading', { name: 'Bạn đã thua' })).toBeVisible({ timeout: 15_000 });
}

/* ---------- S26 / S27 (019) ---------- */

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
export async function openMap(page: Page) {
  await quietMap(page);
  await page.goto(MAP);
  await expect
    .poll(async () => (await village(page).catch(() => ({}))).scene, { timeout: 40_000 })
    .toMatch(/^(3d|2d|still)$/);
  await page.waitForTimeout(500);
}
export const buildingList = (page: Page) => page.getByRole('list', { name: 'Công trình trên bản đồ' });
export const quizItem = (page: Page) => buildingList(page).locator('button[data-item="quiz"]').first();
/** Keyboard list "Công trình trên bản đồ": focus "AI là triệu phú" and press Enter (opens at once). */
export async function openQuizFromList(page: Page) {
  await quizItem(page).focus();
  await page.keyboard.press('Enter');
}
/** "Lịch sử xu" at the corner of S26: the rows (label, amount, when, balance). */
export async function historyRows(page: Page) {
  await page.getByRole('button', { name: 'Lịch sử xu' }).first().click();
  const sheet = page.getByRole('dialog', { name: 'Lịch sử xu' });
  await expect(sheet.locator('.coin-history__row').first()).toBeVisible({ timeout: 15_000 });
  return sheet.locator('.coin-history__row').evaluateAll((els) =>
    els.map((e) => ({
      label: e.querySelector('.coin-history__label')?.textContent ?? '',
      amount: e.querySelector('.coin-history__amount')?.textContent ?? '',
      when: e.querySelector('.coin-history__when')?.textContent ?? '',
      balance: e.querySelector('.coin-history__balance')?.textContent ?? '',
    })),
  );
}
