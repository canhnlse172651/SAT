/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API / data-attribute JSON */
// Shared steps of the 020 QA scripts, set up as test-cases.md "Dữ liệu và tài khoản dùng chung" says. Not a test file.
// Port-aware (SAT_QA_PORT) like specs/023-*/testing/e2e/helpers.ts. Every script works in a brand-new workspace (a GV
// registered through A02's API + HVs it creates and activates), so the in-memory city of one script never sees the HVs,
// bots or "Kênh chung" messages of another.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { type Browser, type BrowserContext, type Locator, type Page, chromium, expect } from '@playwright/test';

export const PORT = Number(process.env['SAT_QA_PORT'] ?? 4173);
export const ORIGIN = `http://127.0.0.1:${PORT}`;
export const HD = { width: 1280, height: 720 };
export const DESKTOP = { width: 1280, height: 800 };
export const PHONE = { width: 390, height: 844 };
export const SMALL = { width: 360, height: 640 };
export const FULL = { width: 1920, height: 1080 };
export const MAP = '/giai-tri';

export const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/* ---------- evidence ---------- */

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

export async function call(page: Page, method: string, path: string, data?: unknown, headers: Record<string, string> = {}) {
  const res = await page.request.fetch(path, { method, data, headers: { Origin: ORIGIN, ...headers } });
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

/* ---------- browsers and sessions ---------- */

const opened: BrowserContext[] = [];
let gpu: Browser | null = null;
let soft: Browser | null = null;
export async function closeOpened() {
  for (const c of opened.splice(0)) await c.close().catch(() => undefined);
  if (gpu) await gpu.close().catch(() => undefined);
  if (soft) await soft.close().catch(() => undefined);
  gpu = null;
  soft = null;
}
/** Pages run in a Chromium on the machine's GPU (test-cases.md "Đã xây": `--use-angle=d3d11 --ignore-gpu-blocklist`). */
async function deviceBrowser(fallback: Browser, noWebGL?: boolean): Promise<Browser> {
  if (noWebGL) {
    soft ??= await chromium.launch({ args: ['--disable-webgl', '--disable-3d-apis'] });
    return soft;
  }
  if (process.env.QA_SWIFTSHADER) return fallback;
  gpu ??= await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  return gpu;
}

export interface HvOptions {
  viewport?: { width: number; height: number };
  /** Bản 2D: Chromium `--disable-webgl --disable-3d-apis`. */
  noWebGL?: boolean;
  reducedMotion?: boolean;
  /** Media features Playwright cannot emulate natively (CDP). */
  media?: { name: string; value: string }[];
  forcedColors?: boolean;
  bypassCSP?: boolean;
}

export async function newPage(browser: Browser, o: HvOptions = {}) {
  const ctx = await (await deviceBrowser(browser, o.noWebGL)).newContext({
    viewport: o.viewport ?? HD,
    baseURL: ORIGIN,
    reducedMotion: o.reducedMotion ? 'reduce' : 'no-preference',
    forcedColors: o.forcedColors ? 'active' : 'none',
    bypassCSP: o.bypassCSP,
  });
  opened.push(ctx);
  const page = await ctx.newPage();
  if (o.media?.length) {
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setEmulatedMedia', { features: o.media });
  }
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  return { ctx, page };
}

export interface Hv {
  ctx: BrowserContext;
  page: Page;
  id: string;
  name: string;
  email?: string;
}

/** A second GV (a fresh workspace) signed up through A02's API. */
export async function newWorkspace(browser: Browser) {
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
/** A new activated HV of the workspace of the GV signed in on `gvPage`. */
export async function hvOf(browser: Browser, gvPage: Page, name = `HV QA ${uid()}`, o: HvOptions = {}): Promise<Hv> {
  const email = `hv+${uid()}@sat.dev`;
  const s = await api<{ id: string }>(gvPage, 'POST', '/api/students', { displayName: name, email });
  await api(gvPage, 'POST', `/api/students/${s.id}/activate`);
  const { ctx, page } = await newPage(browser, o);
  await api(page, 'POST', '/api/dev/session', { role: 'HV', userId: s.id }, 201);
  return { ctx, page, id: s.id, name, email };
}
/** The same HV in another browser (context): a new dev session for the same user. */
export async function sameHv(browser: Browser, hv: Hv, o: HvOptions = {}): Promise<Hv> {
  const { ctx, page } = await newPage(browser, o);
  await api(page, 'POST', '/api/dev/session', { role: 'HV', userId: hv.id }, 201);
  return { ...hv, ctx, page };
}
/** A workspace with `names.length` HVs (names given; '' = generated). */
export async function city(browser: Browser, names: string[], o: HvOptions | HvOptions[] = {}) {
  const g = await newWorkspace(browser);
  const hvs: Hv[] = [];
  for (let i = 0; i < names.length; i++)
    hvs.push(await hvOf(browser, g.page, names[i] || undefined, Array.isArray(o) ? (o[i] ?? {}) : o));
  return { g, hvs };
}

/* ---------- S26 + 020 state ---------- */

export async function village(page: Page): Promise<any> {
  const raw = await page.locator('[data-village]').first().getAttribute('data-village').catch(() => null);
  return JSON.parse(raw ?? '{}');
}
export async function state(page: Page): Promise<any> {
  const raw = await page.locator('.city-layer').first().getAttribute('data-city', { timeout: 3000 }).catch(() => null);
  return JSON.parse(raw ?? '{}');
}
export async function waitScene(page: Page, timeout = 40_000) {
  await expect
    .poll(async () => (await village(page).catch(() => ({}))).scene, { timeout })
    .toMatch(/^(3d|2d|still)$/);
}
/** Closes 023's daily box ("Để sau") and — unless `keepRules` — 020's rules box ("Tôi đã hiểu"), like a user. */
export async function dismissBoxes(page: Page, keepRules = false) {
  const ok = page.getByRole('button', { name: 'Tôi đã hiểu' });
  const later = page.getByRole('button', { name: 'Để sau' });
  let quiet = 0;
  for (let k = 0; k < 60 && quiet < 5; k++) {
    let acted = false;
    for (const btn of keepRules ? [later] : [ok, later])
      if (await btn.isVisible().catch(() => false)) {
        acted = true;
        await btn.click({ timeout: 1500 }).catch(() => undefined);
      }
    if (acted) quiet = 0;
    else quiet++;
    await page.waitForTimeout(400);
  }
}
/** Opens S26 and waits until the city stream is online. */
export async function openCity(page: Page, o: { keepRules?: boolean; path?: string } = {}) {
  await page.goto(o.path ?? MAP);
  await waitScene(page);
  await expect.poll(async () => (await state(page)).connection, { timeout: 20_000 }).toBe('online');
  await dismissBoxes(page, o.keepRules);
}
export async function online(page: Page): Promise<number | null> {
  return (await state(page)).online;
}
export async function waitOnline(page: Page, n: number, timeout = 5000) {
  await expect.poll(async () => (await state(page)).online, { timeout }).toBe(n);
}
export const player = async (page: Page, id: string) => ((await state(page)).players ?? []).find((p: any) => p.id === id);
export const dist = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);

/** The "Đang online: {n}" button of the top bar. */
export const onlineButton = (page: Page) => page.locator('button.city-online');
export const playersDialog = (page: Page) => page.getByRole('dialog', { name: 'Người chơi online' });
export const row = (page: Page, id: string) => playersDialog(page).locator(`[data-player="${id}"]`);

/* ---------- chat panel ---------- */

export const channelIcon = (page: Page) => page.locator('button[data-chat-icon="channel"]');
export const chatIcon = (page: Page) => page.locator('button[data-chat-icon="chat"]');
export const panel = (page: Page) => page.locator('section.city-panel');
export const channelTab = (page: Page) => page.locator('button[role="tab"][data-tab="channel"]');
export const chatTab = (page: Page) => page.locator('button[role="tab"][data-tab="chat"]');
export const channelInput = (page: Page) => page.getByRole('textbox', { name: 'Tin nhắn Kênh chung' });
export const chatInput = (page: Page, name: string) => page.getByRole('textbox', { name: `Trò chuyện với ${name}` });
export const channelList = (page: Page) => page.locator('#city-tabpanel-channel li.city-message');
export const chatList = (page: Page) => page.locator('#city-tabpanel-chat li.city-message');
export const sendButton = (page: Page) => page.locator('section.city-panel:not([hidden]) .city-tabpanel:not([hidden]) button.city-send');
export const optionsButton = (page: Page) => page.locator('section.city-panel button[aria-label="Tùy chọn"]');
export const foldButton = (page: Page) => page.locator('section.city-panel .city-panel__head [aria-label="Thu gọn"]');
export const menu = (page: Page) => page.locator('ul[role="menu"]#city-options-menu');
export const toast = (page: Page, text: string | RegExp) => page.getByText(text).first();

/** Opens the chat panel on "Kênh chung" (round button). */
export async function openChannel(page: Page) {
  if (!(await panel(page).isVisible().catch(() => false))) await channelIcon(page).click();
  if ((await channelTab(page).getAttribute('aria-selected')) !== 'true') await channelTab(page).click();
  await expect(channelInput(page)).toBeVisible();
}
/** Types and sends a "Kênh chung" message from the panel (Enter). */
export async function sayChannel(page: Page, text: string) {
  await openChannel(page);
  await channelInput(page).fill(text);
  await channelInput(page).press('Enter');
  await expect(channelInput(page)).toHaveValue('', { timeout: 5000 });
}
/** Visible texts of the channel messages. */
export async function channelTexts(page: Page): Promise<string[]> {
  return page.locator('#city-tabpanel-channel li.city-message .city-message__text').allInnerTexts();
}
export async function chatTexts(page: Page): Promise<string[]> {
  return page.locator('#city-tabpanel-chat li.city-message .city-message__text').allInnerTexts();
}

/* ---------- invitations and chats ---------- */

/** A opens "Đang online" and chooses "Trò chuyện" on B's row. */
export async function inviteFromList(a: Page, bId: string) {
  await onlineButton(a).click();
  await row(a, bId).getByRole('button', { name: 'Trò chuyện', exact: true }).click();
}
export const inviteBox = (page: Page) => page.getByRole('alertdialog');
/** A invites B through the list and B accepts: a private chat between them. */
export async function startChat(a: Hv, b: Hv) {
  // V26-96: 3D only — an invitation needs the two near each other
  await expect.poll(async () => (await player(a.page, b.id))?.near, { timeout: 10_000 }).toBe(true);
  await inviteFromList(a.page, b.id);
  await expect(inviteBox(b.page)).toBeVisible({ timeout: 5000 });
  await inviteBox(b.page).getByRole('button', { name: 'Đồng ý' }).click();
  await expect.poll(async () => (await state(a.page)).chat?.with, { timeout: 5000 }).toBe(b.id);
  await expect.poll(async () => (await state(b.page)).chat?.with, { timeout: 5000 }).toBe(a.id);
}

/* ---------- raw stream client (API cases) ---------- */

/**
 * Opens a raw SSE client of the signed-in HV on `page` (a blank same-origin page), records every event in
 * `window.__ev` and beats every 3 s. Returns the `cid` of the hello event.
 */
export async function rawClient(page: Page, q: Record<string, string> = {}): Promise<string> {
  if (!page.url().startsWith(ORIGIN)) await page.goto('/api/health');
  return page.evaluate(async (query) => {
    const w = window as any;
    w.__ev = [];
    // V26-96: the stream has no `mode` parameter any more (an unknown field is refused)
    const p = new URLSearchParams({ tab: `qa-${Math.random().toString(36).slice(2)}`, ...query });
    const es = new EventSource(`/api/city/stream?${p}`);
    w.__es = es;
    const types = ['hello', 'tick', 'join', 'leave', 'move', 'busy', 'channel', 'purged', 'invite', 'inviteClosed', 'chatOpen', 'chatMessage', 'chatClosed', 'replaced'];
    return new Promise<string>((resolve, reject) => {
      const t = setTimeout(() => reject(new Error('no hello')), 10_000);
      for (const type of types)
        es.addEventListener(type, (ev) => {
          const data = JSON.parse((ev as MessageEvent).data);
          w.__ev.push(data);
          if (data.type === 'hello') {
            clearTimeout(t);
            w.__cid = data.cid;
            w.__beat = setInterval(() => {
              void fetch('/api/city/beat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cid: data.cid }) });
            }, 3000);
            resolve(data.cid);
          }
        });
    });
  }, q);
}
export async function rawEvents(page: Page): Promise<any[]> {
  return page.evaluate(() => (window as any).__ev ?? []);
}
export async function rawClose(page: Page) {
  await page.evaluate(() => {
    const w = window as any;
    clearInterval(w.__beat);
    w.__es?.close();
  });
}

/** The `cid` the S26 page uses (read from its next heartbeat). */
export async function pageCid(page: Page): Promise<string> {
  const req = await page.waitForRequest((r) => r.url().endsWith('/api/city/beat') && r.method() === 'POST', { timeout: 8000 });
  return JSON.parse(req.postData() ?? '{}').cid;
}

/** "Chỉ đường" → row (and sub-row). */
export async function guideTo(page: Page, name: string, sub?: string) {
  await page.getByRole('button', { name: 'Chỉ đường', exact: true }).click();
  await page.getByRole('menuitem', { name, exact: true }).click();
  if (sub) await page.getByRole('menuitem', { name: sub, exact: true }).click();
}
/** Waits until the own chibi has walked and stopped. */
export async function waitWalk(page: Page, timeout = 60_000) {
  await expect.poll(async () => (await village(page)).player?.walking, { timeout: 10_000 }).toBe(true);
  await expect.poll(async () => (await village(page)).player?.walking, { timeout }).toBe(false);
}
/** Walks the own chibi away (to "Cửa hàng") so the others are far (> 3 m). */
export async function walkAway(page: Page, where = 'Cửa hàng') {
  await guideTo(page, where);
  await waitWalk(page);
}

/** Dev bots in the HV's city. */
export async function bots(page: Page, count: number, wander = true, reply = false): Promise<string[]> {
  return (await api(page, 'POST', '/api/dev/city/bots', { count, wander, reply })).ids;
}
export async function clearBots(page: Page) {
  await call(page, 'DELETE', '/api/dev/city/bots');
}
export async function resetClock(page: Page) {
  await call(page, 'DELETE', '/api/dev/clock');
}

/** Network loss as test-cases.md says: offline + the server-side drop of the HV's stream. */
export async function goOffline(hv: Hv) {
  await call(hv.page, 'POST', '/api/dev/city/drop').catch(() => undefined);
  await hv.ctx.setOffline(true);
}
export async function goOnline(hv: Hv) {
  await hv.ctx.setOffline(false);
}
export async function closeAll() {
  await closeOpened();
}
export type { Locator };

/** Polls `fn` every `step` ms until it is truthy; returns the ms it took (or throws after `timeout`). */
export async function within(fn: () => Promise<unknown>, timeout = 10_000, step = 50): Promise<number> {
  const t0 = Date.now();
  for (;;) {
    if (await fn().catch(() => false)) return Date.now() - t0;
    if (Date.now() - t0 > timeout) throw new Error(`not within ${timeout} ms`);
    await new Promise((r) => setTimeout(r, step));
  }
}
export const SPAWN = { x: 0, z: 2.5 };
/** The floating name button of another player on the 3D map. */
export const nameTag = (page: Page, name: string) => page.locator('.city-tag__name', { hasText: name.length > 24 ? name.slice(0, 20) : name });
export const card = (page: Page, name: string) => page.getByRole('dialog', { name });
/** B goes to the gazebo in the park (> 3 m from the plaza, on screen at the initial zoom). */
export async function toGazebo(page: Page) {
  await guideTo(page, 'Công viên', 'Chòi nghỉ mát');
  await waitWalk(page);
}
/** Samples another player's position on `page` every `ms` until it stops (or `max`). */
export async function trackOther(page: Page, id: string, ms = 100, max = 60_000) {
  const out: { t: number; x: number; z: number; walking: boolean }[] = [];
  const t0 = Date.now();
  let started = false;
  while (Date.now() - t0 < max) {
    const p = await player(page, id);
    if (p) out.push({ t: Date.now() - t0, x: p.x, z: p.z, walking: p.walking });
    if (p?.walking) started = true;
    if (started && p && !p.walking) break;
    if (!started && Date.now() - t0 > 4000) break;
    await page.waitForTimeout(ms);
  }
  return out;
}

/* ---------- seeding "Kênh chung" through the API ---------- */

export interface Sender {
  hv: Hv;
  cid: string;
}
/** `n` new HVs of the workspace of `gvPage`, each with a raw city stream (needed to post), for seeding messages. */
export async function senders(browser: Browser, gvPage: Page, n: number, prefix = 'Người gửi'): Promise<Sender[]> {
  const out: Sender[] = [];
  for (let i = 0; i < n; i++) {
    const hv = await hvOf(browser, gvPage, `${prefix} ${i + 1}`);
    await api(hv.page, 'POST', '/api/city/rules');
    out.push({ hv, cid: await rawClient(hv.page) });
  }
  return out;
}
/**
 * Posts `texts` round-robin over `from` (one message per sender per 1,1 s — the 1 msg/s limit); asserts 2xx. The posts of
 * a round go one after the other (not in parallel), so the server receives them in the order of `texts`.
 */
const lastPost = new Map<string, number>();
export async function postAll(from: Sender[], texts: string[]) {
  for (let i = 0; i < texts.length; i += from.length) {
    const round = texts.slice(i, i + from.length);
    for (let k = 0; k < round.length; k++) {
      // each sender waits ≥ 1,2 s after its own previous post (a slow earlier post in a round must not shorten the gap)
      const prev = lastPost.get(from[k]!.cid) ?? 0;
      const wait = prev + 1200 - Date.now();
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      await api(from[k]!.hv.page, 'POST', '/api/city/channel', { cid: from[k]!.cid, text: round[k] });
      lastPost.set(from[k]!.cid, Date.now());
    }
  }
  // as before: return only once every sender may post again
  const until = Math.max(0, ...from.map((s) => (lastPost.get(s.cid) ?? 0) + 1200 - Date.now()));
  if (until > 0) await new Promise((r) => setTimeout(r, until));
}
/** The text a sighted user sees in an element (skips `.sr-only`). */
export async function seen(loc: Locator): Promise<string> {
  return loc.evaluate((el) => {
    const c = el.cloneNode(true) as HTMLElement;
    c.querySelectorAll('.sr-only').forEach((n) => n.remove());
    return (c.textContent ?? '').replace(/\s+/g, ' ').trim();
  });
}
/** Joins the city as a raw client and accepts the rules (API cases). */
export async function rawJoin(hv: Hv): Promise<string> {
  await api(hv.page, 'POST', '/api/city/rules');
  return rawClient(hv.page);
}

/** Records the app's own city stream events in `window.__city` (call before opening S26) — read-only instrumentation. */
export async function recordStream(page: Page) {
  await page.addInitScript(() => {
    const w = window as any;
    w.__city = [];
    const add = EventSource.prototype.addEventListener;
    const seenEs = new WeakSet<object>();
    EventSource.prototype.addEventListener = function (this: EventSource, type: string, fn: any, opts?: any) {
      if (!seenEs.has(this)) {
        seenEs.add(this);
        const types = ['hello', 'join', 'leave', 'move', 'busy', 'channel', 'purged', 'invite', 'inviteClosed', 'chatOpen', 'chatMessage', 'chatClosed', 'replaced'];
        for (const t of types) add.call(this, t, (ev: any) => w.__city.push(JSON.parse(ev.data)));
      }
      return add.call(this, type, fn, opts);
    } as any;
  });
}
export async function recorded(page: Page): Promise<any[]> {
  return page.evaluate(() => (window as any).__city ?? []);
}
/** Moves a raw client (server-side path) and waits until it stops. */
export async function rawMove(s: Sender, to: { x: number; z: number }) {
  await api(s.hv.page, 'POST', '/api/city/move', { cid: s.cid, to });
}
export const floatingChat = (page: Page) => page.locator('.city-tag__chat');
/** The "Chặn {name}? …" confirmation. */
export const blockAsk = (page: Page, name: string) =>
  page.locator('[role="dialog"], [role="alertdialog"]').filter({ hasText: `Chặn ${name}? Bạn sẽ không nhận lời mời trò chuyện và không thấy tin nhắn Kênh chung của người này nữa.` });
export const blockedDialog = (page: Page) => page.getByRole('dialog', { name: 'Danh sách chặn' });

/* ---------- database and server log (cases that inspect storage / logs) ---------- */
// These cases need the hermetic server started with LOG_LEVEL=info and its MongoDB URI known: run it with
// QA_MONGO_URI=<uri of the in-memory MongoDB> and QA_SERVER_LOG=<file holding the API's stdout>.
export async function db() {
  const uri = process.env.QA_MONGO_URI;
  if (!uri) throw new Error('This case reads MongoDB: set QA_MONGO_URI (see helpers.ts)');
  const { MongoClient } = await import('mongodb');
  const client = await MongoClient.connect(uri);
  return { client, db: client.db() };
}
export async function serverLog(): Promise<string> {
  const file = process.env.QA_SERVER_LOG;
  if (!file) throw new Error('This case reads the server log: set QA_SERVER_LOG (see helpers.ts)');
  const { readFileSync } = await import('node:fs');
  return readFileSync(file, 'utf8');
}
/** Every document of every collection whose JSON contains `text`. */
export async function findInDb(text: string): Promise<string[]> {
  const { client, db: d } = await db();
  try {
    const hits: string[] = [];
    for (const c of await d.listCollections().toArray()) {
      for (const doc of await d.collection(c.name).find({}).toArray()) if (JSON.stringify(doc).includes(text)) hits.push(`${c.name}:${String(doc._id)}`);
    }
    return hits;
  } finally {
    await client.close();
  }
}

/**
 * Contrast audit of the 020 chat elements over a test background (black / white): hides the map canvas, paints the map
 * block in `bg`, then for every visible text / icon / edge of the chat composites the translucent backgrounds of the
 * element and its ancestors over `bg` and returns the failures (text < 4,5:1, icon and edge < 3:1).
 */
export async function contrastAudit(page: Page, bg: '#000000' | '#ffffff'): Promise<string[]> {
  return page.evaluate((under) => {
    document.querySelectorAll('canvas').forEach((c) => ((c as HTMLElement).style.visibility = 'hidden'));
    const host = document.querySelector<HTMLElement>('.village') ?? document.body;
    host.style.background = under;
    const nums = (c: string) => (c.match(/[\d.]+/g) ?? []).map(Number);
    const mix = (top: number[], base: number[]) => {
      const a = top.length === 4 ? top[3]! : 1;
      return [0, 1, 2].map((i) => top[i]! * a + base[i]! * (1 - a));
    };
    const lum = (rgb: number[]) => {
      const [r, g, b] = rgb.map((v) => {
        const x = v / 255;
        return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    const ratio = (a: number[], b: number[]) => {
      const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
      return (x! + 0.05) / (y! + 0.05);
    };
    const backdrop = (el: Element): number[] => {
      const chain: Element[] = [];
      for (let n: Element | null = el; n; n = n.parentElement) chain.unshift(n);
      let col = nums(under === '#000000' ? 'rgb(0,0,0)' : 'rgb(255,255,255)');
      for (const n of chain) {
        if (!n.closest('.city-layer, .overlay__panel, .city-float, [role="alertdialog"]') && n !== el) continue;
        const c = nums(getComputedStyle(n).backgroundColor);
        if (c.length === 4 && c[3] === 0) continue;
        col = mix(c, col);
      }
      return col;
    };
    const out: string[] = [];
    const sel = 'section.city-panel:not([hidden]) *, [data-chat-icon] *, [data-chat-icon], .city-tag__chat, .city-bubble, .overlay__panel.city-players *, .overlay__panel.city-card *, .overlay__panel.city-invite *, .city-menu *, .city-float *';
    for (const el of Array.from(document.querySelectorAll<HTMLElement>(sel))) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height || getComputedStyle(el).visibility === 'hidden' || el.closest('[hidden]')) continue;
      const c = getComputedStyle(el);
      const back = backdrop(el);
      const ownText = Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent!.trim()) && !el.classList.contains('sr-only');
      if (ownText) {
        const fg = mix(nums(c.color), back);
        const v = ratio(fg, back);
        if (v < 4.5) out.push(`text "${el.textContent!.trim().slice(0, 20)}" ${v.toFixed(2)}`);
      }
      if (el.tagName.toLowerCase() === 'svg') {
        const stroke = c.stroke !== 'none' ? c.stroke : c.fill !== 'none' ? c.fill : c.color;
        const v = ratio(mix(nums(stroke), back), back);
        if (v < 3) out.push(`icon in ${el.parentElement?.className} ${v.toFixed(2)}`);
      }
      if ((el.tagName === 'INPUT' || el.tagName === 'BUTTON') && parseFloat(c.borderTopWidth) > 0) {
        const outer = el.parentElement ? backdrop(el.parentElement) : back;
        const v = ratio(mix(nums(c.borderTopColor), outer), outer);
        if (v < 3) out.push(`edge of ${el.tagName} ${el.getAttribute('aria-label') ?? el.className} ${v.toFixed(2)}`);
      }
    }
    return out;
  }, bg);
}
