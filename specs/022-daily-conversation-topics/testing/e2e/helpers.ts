/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API / data-attribute JSON */
// Shared steps of the 022 QA scripts (S31 topic stories), set up as test-cases.md "Dữ liệu và tài khoản dùng chung" says.
// Not a test file.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { type Browser, type BrowserContext, type Page, chromium, expect } from '@playwright/test';

export const ORIGIN = `http://127.0.0.1:${process.env['SAT_QA_PORT'] ?? 4173}`;
export const DESKTOP = { width: 1280, height: 800 };
export const PHONE = { width: 390, height: 844 };
export const WIDE = { width: 1900, height: 1000 };

export const TOPIC = (t: string) => `/giai-tri/giao-tiep/${t}`;
export const MAP = '/giai-tri';

/** Topics 2 – 9: id, map / list name, S31 title, number of stages. */
export const TOPICS = [
  { id: 'khach-san', name: 'Khách sạn', title: 'Khách sạn · 酒店 jiǔdiàn', n: 5 },
  { id: 'sieu-thi-cho', name: 'Siêu thị & chợ', title: 'Siêu thị & chợ · 超市和市场 chāoshì hé shìchǎng', n: 3 },
  { id: 'tra-sua-ca-phe', name: 'Trà sữa & cà phê', title: 'Trà sữa & cà phê · 奶茶店和咖啡馆 nǎichádiàn hé kāfēiguǎn', n: 3 },
  { id: 'di-lai', name: 'Đi lại & hỏi đường', title: 'Đi lại & hỏi đường · 出行和问路 chūxíng hé wèn lù', n: 3 },
  { id: 'benh-vien', name: 'Bệnh viện & nhà thuốc', title: 'Bệnh viện & nhà thuốc · 医院和药店 yīyuàn hé yàodiàn', n: 3 },
  { id: 'ngan-hang-buu-dien', name: 'Ngân hàng & bưu điện', title: 'Ngân hàng & bưu điện · 银行和邮局 yínháng hé yóujú', n: 3 },
  { id: 'ga-tau-san-bay', name: 'Ga tàu', title: 'Ga tàu · 火车站 huǒchēzhàn', n: 3 },
  { id: 'san-bay', name: 'Sân bay', title: 'Sân bay · 机场 jīchǎng', n: 4 },
] as const;

export const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
export const runId = () => crypto.randomUUID();

/** Screenshot evidence: into QA_SHOTS (the QA agent's run folder) or the replay run folder. */
export async function evidence(page: Page, tc: string, n: number | string = 1): Promise<void> {
  const dir = process.env.QA_SHOTS ?? (process.env.SAT_MODULE_RUN_DIR && join(process.env.SAT_MODULE_RUN_DIR, 'screenshots'));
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
/**
 * The pages run in a Chromium on the machine's GPU (ANGLE / D3D11, ~50 fps) like a real device. The default headless
 * Chromium draws WebGL with SwiftShader at ~12 fps, so S31 falls back to the still mode of AC-21.5 (walks jump, no dimming)
 * and the animated interludes the test cases describe could not be observed.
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
  /** Fake device Mandarin voice (test-cases.md "Giọng đọc giả lập"). */
  voice?: boolean;
  deviceScaleFactor?: number;
  /** Fake voices: also a zh-HK voice listed first; reading ends after `voiceEndMs`; every reading fails. */
  voiceHK?: boolean;
  voiceEndMs?: number;
  voiceError?: boolean;
}

async function newPage(browser: Browser, o: HvOptions = {}) {
  const ctx = await (await deviceBrowser(browser)).newContext({
    viewport: o.viewport ?? DESKTOP,
    baseURL: ORIGIN,
    deviceScaleFactor: o.deviceScaleFactor,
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
  if (o.voice)
    await ctx.addInitScript((vo: { hk: boolean; endMs: number; error: boolean }) => {
      const w = window as any;
      w.__spoken = [];
      const voices: any[] = [{ name: 'Test zh', lang: 'zh-CN', default: false, localService: true, voiceURI: 'zh' }];
      if (vo.hk) voices.unshift({ name: 'Test HK', lang: 'zh-HK', default: false, localService: true, voiceURI: 'hk' });
      const listeners: any[] = [];
      const synth = {
        speaking: false,
        pending: false,
        paused: false,
        getVoices: () => voices,
        speak(u: any) {
          w.__spoken.push({ text: u.text, rate: u.rate, lang: u.voice?.lang });
          synth.speaking = true;
          if (vo.error) {
            setTimeout(() => {
              synth.speaking = false;
              u.onerror?.({ error: 'synthesis-failed' });
            }, 50);
            return;
          }
          u.onstart?.({});
          setTimeout(() => {
            synth.speaking = false;
            u.onend?.({});
          }, vo.endMs);
        },
        cancel() {
          w.__spoken.push('cancel');
          synth.speaking = false;
        },
        pause() {},
        resume() {},
        addEventListener: (_: string, f: any) => listeners.push(f),
        removeEventListener() {},
        onvoiceschanged: null,
      };
      Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
      // a real SpeechSynthesisUtterance refuses a fake voice object: the utterance is faked too
  (window as any).SpeechSynthesisUtterance = class {
    text: string; rate = 1; pitch = 1; volume = 1; lang = ''; voice: unknown = null;
    onstart: unknown = null; onend: unknown = null; onerror: unknown = null; onboundary: unknown = null;
    constructor(t: string) { this.text = t; }
    addEventListener() {}
    removeEventListener() {}
  };
    }, { hk: !!o.voiceHK, endMs: o.voiceEndMs ?? 400, error: !!o.voiceError });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.log('[console.error]', m.text()); });
  page.on('framenavigated', (f) => { if (f === page.mainFrame() && process.env.QA_NAV) console.log('[nav]', f.url()); });
  return { ctx, page };
}

/** Seeded HV (hv1 … hv3) signed in through the real login. */
export async function seedHv(browser: Browser, n: 1 | 2 | 3, o: HvOptions = {}) {
  const { ctx, page } = await newPage(browser, o);
  await api(page, 'POST', '/api/auth/login', { email: `hv${n}@sat.dev`, password: 'HocVien2026' });
  return { ctx, page };
}

/** A brand-new activated HV of the seeded workspace (clean progress). */
export async function newHv(browser: Browser, o: HvOptions = {}) {
  const gv = await newPage(browser, DESKTOP_OPTS);
  await api(gv.page, 'POST', '/api/dev/session', { role: 'GV' }, 201);
  const s = await api<{ id: string }>(gv.page, 'POST', '/api/students', {
    displayName: `HV QA ${uid()}`,
    email: `hv+${uid()}@sat.dev`,
  });
  await api(gv.page, 'POST', `/api/students/${s.id}/activate`);
  await gv.ctx.close();
  const { ctx, page } = await newPage(browser, o);
  await api(page, 'POST', '/api/dev/session', { role: 'HV', userId: s.id }, 201);
  return { ctx, page, id: s.id };
}
const DESKTOP_OPTS: HvOptions = { viewport: DESKTOP };

/** A second page of the same HV (another device): copies the session cookie into a new context. */
export async function sameHvOtherDevice(browser: Browser, from: BrowserContext, o: HvOptions = {}) {
  const { ctx, page } = await newPage(browser, o);
  await ctx.addCookies(await from.cookies());
  return { ctx, page };
}

/* ---------- S31 ---------- */

export async function story(page: Page): Promise<any> {
  const raw = await page.locator('[data-screen="S31"][data-story]').getAttribute('data-story');
  return JSON.parse(raw ?? '{}');
}
export async function anchors(page: Page): Promise<any> {
  const raw = await page.locator('[data-anchors]').first().getAttribute('data-anchors');
  return JSON.parse(raw ?? '{}');
}
export async function waitPhase(page: Page, phases: string[], timeout = 30_000) {
  await expect
    .poll(async () => (await story(page).catch(() => ({}))).phase, { timeout })
    .toMatch(new RegExp(`^(${phases.join('|')})$`));
}
export async function openTopic(page: Page, topic: string) {
  await page.goto(TOPIC(topic));
  await expect(page.locator('[data-screen="S31"]')).toBeVisible();
  await waitPhase(page, ['await', 'stage', 'finished', 'review']);
}

/** Text of the bottom panel's stage head "Chặng {s}/{n} · {tên} {chữ Hán} {pinyin}" (spaces normalised). */
export async function panelHead(page: Page): Promise<string> {
  const t = await page.locator('.story-panel__head').last().innerText();
  return t.replace(/\s+/g, ' ').trim();
}

/** Talks to the marked character and answers every turn right until the stage ends. Returns the stage number played. */
export async function playStage(page: Page, opts: { wrongFirst?: boolean } = {}) {
  await waitPhase(page, ['await', 'stage'], 60_000);
  const s = (await story(page)).stage as number;
  if ((await story(page)).phase === 'await') {
    await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
    await waitPhase(page, ['stage'], 30_000);
  }
  for (let i = 0; i < 200; i++) {
    const st = await story(page);
    if (st.phase !== 'stage' || st.stage !== s) break;
    const doneText = page.getByText(new RegExp(`^Đã xong chặng ${s}/`));
    if (await doneText.isVisible().catch(() => false)) break;
    if (await page.getByRole('button', { name: 'Xem tổng kết' }).isVisible().catch(() => false)) break;
    if (opts.wrongFirst) {
      const wrong = page.locator('.conv-option:not([data-right="true"])[data-state="open"]:not([aria-disabled="true"])').first();
      if (await wrong.isVisible().catch(() => false)) {
        await wrong.click();
        await page.waitForTimeout(150);
      }
    }
    const right = page.locator('.conv-option[data-right="true"][data-state="open"]').first();
    if (await right.isVisible().catch(() => false)) {
      await right.click();
      await page.waitForTimeout(150);
    } else await page.waitForTimeout(250);
  }
  return s;
}

/** Waits until the next stage can be started (interlude over) or the story has finished. */
export async function afterInterlude(page: Page, timeout = 60_000) {
  await waitPhase(page, ['await', 'finished', 'review'], timeout);
}

/** Frames of an interlude: every ~350 ms until the next stage can start — `at`, anchors and (optionally) a screenshot. */
export async function watchInterlude(page: Page, tc?: string, tag = 'i', timeout = 60_000) {
  const frames: { t: number; phase: string; at: string; a: any; panel: string; phase2?: string }[] = [];
  const t0 = Date.now();
  let k = 0;
  while (Date.now() - t0 < timeout) {
    const st = await story(page).catch(() => ({}) as any);
    const a = await anchors(page).catch(() => ({}));
    const panel = (await page.locator('.story-panel').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
    // the phase again after the panel was read: a frame counts as "inside the interlude" only when both reads agree
    // (the three reads are not atomic — 2026-12-08 TC-199 caught the panel of the next stage in a frame read as interlude)
    const phase2 = (await story(page).catch(() => ({}) as any)).phase;
    frames.push({ t: Date.now() - t0, phase: st.phase, at: st.at, a, panel, phase2 });
    if (tc && k < 60 && k % 2 === 0) {
      const dir = process.env.QA_SHOTS;
      if (dir) await page.screenshot({ path: join(dir, `${tc}-${tag}-${String(k).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 50 });
    }
    k++;
    if (st.phase && st.phase !== 'interlude' && st.phase !== 'stage' && frames.length > 1) break;
    await page.waitForTimeout(100);
  }
  if (process.env.QA_NAV) console.log('[interlude]', frames.map((f) => `${f.t}:${f.phase}:${f.at}:${f.a?.you?.x},${f.a?.you?.y}`).join(' '));
  return frames;
}
/**
 * Learns the whole story of the open S31: a picture at the start of every stage and every few frames of every interlude,
 * the stage heads and the history text at the end of each stage. Returns what it saw.
 */
export async function playStory(page: Page, tc: string, n: number) {
  const seen: { heads: string[]; talk: string[]; ats: string[][]; history: string[]; panels: string[][]; end: string[]; endA: any[]; startA: any[] } = { heads: [], talk: [], ats: [], history: [], panels: [], end: [], endA: [], startA: [] };
  for (let s = 1; s <= n; s++) {
    await waitPhase(page, ['await'], 60_000);
    seen.heads.push(await panelHead(page));
    seen.talk.push((await page.locator('.story-panel__talk').last().innerText()).trim());
    await page.waitForTimeout(600);
    await evidence(page, tc, `s${s}`);
    await playStage(page);
    seen.history.push(await historyText(page));
    await page.getByRole('button', { name: 'Lịch sử hội thoại' }).click();
    if (s < n) {
      const f = await watchInterlude(page, tc, `i${s}`);
      seen.startA.push(f[0]?.a ?? {});
      seen.ats.push(f.map((x) => x.at));
      seen.panels.push(f.map((x) => x.panel));
      seen.end.push((await story(page)).at);
      await page.waitForTimeout(400);
      seen.endA.push(await anchors(page));
    }
  }
  await expect(page.getByRole('button', { name: 'Xem tổng kết' })).toBeVisible();
  return seen;
}

/** Screen distance (px) between the HV's chibi and meeting point `meet` in an anchors snapshot. */
export function youTo(a: any, meet: string): number {
  const p = a[`meet:${meet}`];
  if (!a.you || !p) return Infinity;
  return Math.hypot(a.you.x - p.x, a.you.y - p.y);
}

/** Is the anchor `p` inside the scene area? */
export async function inScene(page: Page, p: { x: number; y: number } | undefined) {
  if (!p) return false;
  const box = (await page.locator('.story-stage').boundingBox())!;
  return p.x >= 0 && p.x <= box.width && p.y >= 0 && p.y <= box.height;
}

/** Records stages 1…k of a new run through the API (as the TC preconditions do). */
export async function stagesViaApi(page: Page, topic: string, k: number, from = 1, id = runId()) {
  for (let s = from; s <= k; s++)
    await api(page, 'POST', '/api/conversation/story/stages', { topic, runId: id, stage: s, mistakes: 0 });
  return id;
}

/** Floating names (role labels) shown in the stage: { who: visible }. */
export async function nameVisibility(page: Page): Promise<Record<string, boolean>> {
  return page.evaluate(() => {
    const out: Record<string, boolean> = {};
    for (const e of Array.from(document.querySelectorAll<HTMLElement>('.story-name'))) {
      const who = Array.from(e.classList).find((c) => c.startsWith('story-name--'))?.slice(12) ?? '?';
      out[who] = getComputedStyle(e).visibility === 'visible' && getComputedStyle(e).display !== 'none';
    }
    return out;
  });
}

/** The history panel's text (opens "Lịch sử hội thoại"). */
export async function historyText(page: Page): Promise<string> {
  const btn = page.getByRole('button', { name: 'Lịch sử hội thoại' });
  if ((await btn.getAttribute('aria-expanded')) !== 'true') await btn.click();
  const panel = page.locator('.story-history');
  await expect(panel).toBeVisible();
  return (await panel.innerText()).replace(/\s+/g, ' ');
}

/** Signs in to the S26 map dismissing 020's rules box if it shows. */
export async function openMap(page: Page) {
  await page.goto(MAP);
  await dismissMapBoxes(page);
}
/**
 * Closes the one-time boxes of S26 as the shared test data says ("Quy tắc trò chuyện" of 020, then "Nhiệm vụ hôm nay" of
 * 023, which opens only after the rules box — at the first S26 opening of the day of each account, possibly a moment
 * later). Returns once the map is ready (or shows its 3D error) and no box has shown for 2 s, at most after `ms`.
 * (2026-12-05 run: the old helper looked for the missions box once, right after the rules click, and missed it.)
 */
export async function dismissMapBoxes(page: Page, ms = 12_000) {
  const end = Date.now() + ms;
  let quietSince = Date.now();
  while (Date.now() < end) {
    const ok = page.getByRole('button', { name: 'Tôi đã hiểu' });
    if (await ok.isVisible().catch(() => false)) {
      await ok.click({ timeout: 3000 }).catch(() => undefined);
      quietSince = Date.now();
      continue;
    }
    const box = page.getByRole('dialog', { name: 'Nhiệm vụ hôm nay' });
    if (await box.isVisible().catch(() => false)) {
      await page.keyboard.press('Escape');
      await page.waitForTimeout(200);
      quietSince = Date.now();
      continue;
    }
    const ready = await page
      .evaluate(() => {
        const raw = document.querySelector('[data-village]')?.getAttribute('data-village');
        const v = raw ? JSON.parse(raw) : {};
        return !!v.player || !!document.querySelector('[data-scene3d="error"]') || !document.querySelector('[data-village]');
      })
      .catch(() => false);
    if (ready && Date.now() - quietSince >= 2000) return;
    await page.waitForTimeout(200);
  }
}
export async function village(page: Page): Promise<any> {
  const raw = await page.locator('[data-village]').first().getAttribute('data-village');
  return JSON.parse(raw ?? '{}');
}

/** The map state when the map is shown, else null within 1 s (a walk loop must not wait forever once S31 has opened). */
export async function villageNow(page: Page): Promise<any | null> {
  const raw = await page.locator('[data-village]').first().getAttribute('data-village', { timeout: 1000 }).catch(() => null);
  return raw ? JSON.parse(raw) : null;
}

/* ---------- 2026-12-03 run (V26-95 rewrite): extra sessions ---------- */

/** A blank page (no session) with the run's options. */
export async function anonPage(browser: Browser, o: HvOptions = {}) {
  return newPage(browser, o);
}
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
/** A new activated HV in the workspace of the GV signed in on `gvPage`, signed in on a page of its own. */
export async function hvOf(browser: Browser, gvPage: Page, o: HvOptions = {}) {
  const s = await api<{ id: string }>(gvPage, 'POST', '/api/students', { displayName: `HV B ${uid()}`, email: `hv+${uid()}@sat.dev` });
  await api(gvPage, 'POST', `/api/students/${s.id}/activate`);
  const { ctx, page } = await newPage(browser, o);
  await api(page, 'POST', '/api/dev/session', { role: 'HV', userId: s.id }, 201);
  return { ctx, page, id: s.id };
}
/** A GV page of the seeded workspace (dev session). */
export async function gvPage(browser: Browser, o: HvOptions = {}) {
  const { ctx, page } = await newPage(browser, { viewport: DESKTOP, ...o });
  await api(page, 'POST', '/api/dev/session', { role: 'GV' }, 201);
  return { ctx, page };
}

/* ---------- S26 map helpers (2026-12-03 run) ---------- */

/** Opens S26 and waits for the 3D map with the chibi (`player` in `[data-village]`). */
export async function openMap3d(page: Page) {
  await openMap(page);
  await expect.poll(async () => (await village(page).catch(() => ({}))).player?.x, { timeout: 60_000 }).not.toBeUndefined();
  await dismissMapBoxes(page, 8000);
}
/** Waits until the chibi stops walking (and has no goal). */
export async function waitStill(page: Page, timeout = 40_000) {
  await expect.poll(async () => { const v = await village(page); return v.player && !v.player.walking && !v.goal; }, { timeout, intervals: [100] }).toBe(true);
}
/** The "Chỉ đường" menu: opens it. */
export async function openGuide(page: Page) {
  await page.getByRole('button', { name: 'Chỉ đường', exact: true }).click();
  await expect(page.getByRole('menu', { name: 'Chỉ đường' })).toBeVisible();
}
/** Top-level row names of the open "Chỉ đường" menu. */
export async function guideRows(page: Page, menu = 'Chỉ đường'): Promise<string[]> {
  return (await page.getByRole('menu', { name: menu }).locator('.village-guide__name').allInnerTexts()).map((s) => s.trim());
}
/** Ground distance (m) between the chibi and a door. */
export function toDoor(v: any, id: string): number {
  const d = v.doors?.[id];
  if (!d || !v.player) return Infinity;
  return Math.hypot(v.player.x - d[0], v.player.z - d[1]);
}

/** Starts a fresh run of the open S31 ("Tùy chọn" → "Bắt đầu lại từ đầu", confirmed when asked). */
export async function restartStory(page: Page) {
  await page.getByRole('button', { name: 'Tùy chọn' }).click();
  await page.getByRole('button', { name: 'Bắt đầu lại từ đầu' }).click();
  const ok = page.getByRole('button', { name: 'Bắt đầu lại', exact: true });
  if (await ok.isVisible().catch(() => false)) await ok.click();
  await waitPhase(page, ['await']);
}
/** Sets a switch of "Tùy chọn" ("Pinyin", "Nghĩa", "Tự động đọc"); returns false when the switch is not there. */
export async function setOption(page: Page, name: string, on: boolean): Promise<boolean> {
  await page.getByRole('button', { name: 'Tùy chọn' }).click();
  const sw = page.getByRole('switch', { name });
  if (!(await sw.isVisible().catch(() => false))) {
    await page.keyboard.press('Escape');
    return false;
  }
  if (((await sw.getAttribute('aria-checked')) === 'true') !== on) await sw.click();
  await page.keyboard.press('Escape');
  return true;
}
/** Records in the page every new speech bubble: window.__bubbles = [{ t, who, han }]. */
export async function watchBubbles(page: Page) {
  await page.evaluate(() => {
    const w = window as any;
    w.__bubbles = [];
    let last = '';
    const tick = () => {
      const b = document.querySelector<HTMLElement>('.story-bubble');
      const han = b?.querySelector('.story-line__han')?.textContent ?? '';
      const k = `${b?.dataset.speaker}|${han}`;
      if (b && han && k !== last) {
        last = k;
        w.__bubbles.push({ t: performance.now(), who: b.dataset.speaker, han });
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

/** Learns every remaining stage of the open S31 (answers right) and opens "Tổng kết" when `review`. */
export async function playAll(page: Page, review = true) {
  for (let i = 0; i < 25; i++) {
    await waitPhase(page, ['await', 'finished', 'review'], 90_000);
    const st = await story(page);
    if (st.phase !== 'await') break;
    await playStage(page);
    if (await page.getByRole('button', { name: 'Xem tổng kết' }).isVisible().catch(() => false)) break;
  }
  const btn = page.getByRole('button', { name: 'Xem tổng kết' });
  await expect(btn).toBeVisible({ timeout: 30_000 });
  if (review) {
    await btn.click();
    await expect(page.locator('.story-review')).toBeVisible();
  }
}

/** Plays the stage that waits (talks to the marked character) making exactly `k` mistakes (≤ 2 per turn, first turns first). */
export async function playStageMistakes(page: Page, k: number, onTurn?: (turn: number) => Promise<void>) {
  await waitPhase(page, ['await', 'stage'], 90_000);
  const s = (await story(page)).stage as number;
  if ((await story(page)).phase === 'await') {
    await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
    await waitPhase(page, ['stage'], 30_000);
  }
  let left = k;
  let last = -1;
  for (let i = 0; i < 400; i++) {
    const st = await story(page);
    if (st.phase !== 'stage' || st.stage !== s) break;
    if (await page.getByText(new RegExp(`^Đã xong chặng ${s}/`)).isVisible().catch(() => false)) break;
    if (await page.getByRole('button', { name: 'Xem tổng kết' }).isVisible().catch(() => false)) break;
    if ((await page.locator('.conv-option[data-state="open"]').count()) === 3 && st.turn !== last) {
      last = st.turn;
      if (onTurn) await onTurn(st.turn);
      for (let w = 0; w < 2 && left > 0; w++, left--) {
        await page.locator('.conv-option:not([data-right="true"])[data-state="open"]:not([aria-disabled="true"])').first().click();
        await page.waitForTimeout(120);
      }
      await page.locator('.conv-option[data-right="true"][data-state="open"]').click();
    }
    await page.waitForTimeout(150);
  }
  return s;
}

/** Waits until the HV's chibi starts moving, then until it stands still; returns the walk's duration (ms) and the path. */
export async function followWalk(page: Page, timeout = 15_000) {
  const t0 = Date.now();
  let prev = (await anchors(page)).you;
  let started = 0;
  let still = 0;
  const path: { x: number; y: number }[] = [];
  while (Date.now() - t0 < timeout) {
    await page.waitForTimeout(80);
    const a = (await anchors(page)).you;
    const moved = Math.hypot(a.x - prev.x, a.y - prev.y) > 0.5;
    if (moved && !started) started = Date.now();
    if (started) path.push(a);
    if (started && !moved) {
      still++;
      if (still >= 4) return { ms: Date.now() - started - 4 * 80, path, startedAfter: started - t0 };
    } else still = 0;
    prev = a;
  }
  return { ms: started ? -1 : 0, path, startedAfter: started ? started - t0 : -1 };
}

/* ---------- S26 ground points (2026-12-03 run, part 2) ---------- */

/**
 * Screen point (px, relative to `.village-map`) of a ground point (x, z): the ground plane maps to the screen by a
 * homography, fitted (least squares) on the `doors` of `[data-village]` — every door gives its ground and screen point.
 */
export function groundPx(v: any, x: number, z: number): [number, number] {
  const pts = Object.values(v.doors as Record<string, number[]>).map((d) => d as [number, number, number, number]);
  // normalise for a well-conditioned fit
  const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const mz = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  const mu = pts.reduce((s, p) => s + p[2], 0) / pts.length;
  const mv = pts.reduce((s, p) => s + p[3], 0) / pts.length;
  const sg = 50;
  const su = 500;
  const A: number[][] = [];
  const b: number[] = [];
  for (const [X0, Z0, u0, v0] of pts) {
    const X = (X0 - mx) / sg;
    const Z = (Z0 - mz) / sg;
    const u = (u0 - mu) / su;
    const w = (v0 - mv) / su;
    A.push([X, Z, 1, 0, 0, 0, -u * X, -u * Z]);
    b.push(u);
    A.push([0, 0, 0, X, Z, 1, -w * X, -w * Z]);
    b.push(w);
  }
  // normal equations
  const N = Array.from({ length: 8 }, (_, i) => Array.from({ length: 9 }, (_, j) => (j < 8 ? A.reduce((s, r) => s + r[i]! * r[j]!, 0) : A.reduce((s, r, k) => s + r[i]! * b[k]!, 0))));
  for (let c = 0; c < 8; c++) {
    let p = c;
    for (let r = c + 1; r < 8; r++) if (Math.abs(N[r]![c]!) > Math.abs(N[p]![c]!)) p = r;
    [N[c], N[p]] = [N[p]!, N[c]!];
    for (let r = 0; r < 8; r++) {
      if (r === c) continue;
      const f = N[r]![c]! / N[c]![c]!;
      for (let k = c; k < 9; k++) N[r]![k]! -= f * N[c]![k]!;
    }
  }
  const h = N.map((r, i) => r[8]! / r[i]!);
  const X = (x - mx) / sg;
  const Z = (z - mz) / sg;
  const den = h[6]! * X + h[7]! * Z + 1;
  return [((h[0]! * X + h[1]! * Z + h[2]!) / den) * su + mu, ((h[3]! * X + h[4]! * Z + h[5]!) / den) * su + mv];
}
/** The `.village-map` box. */
export async function mapBox(page: Page) {
  return (await page.locator('.village-map').boundingBox())!;
}
/** Taps the ground point (x, z) of the map (it must be inside the window). */
export async function tapGround(page: Page, x: number, z: number) {
  const v = await village(page);
  const [sx, sy] = groundPx(v, x, z);
  const box = await mapBox(page);
  expect(sx >= 0 && sy >= 0 && sx <= box.width && sy <= box.height, `ground ${x},${z} on screen (${Math.round(sx)},${Math.round(sy)})`).toBe(true);
  await page.mouse.click(box.x + sx, box.y + sy);
  return [sx, sy] as const;
}
/** Pans the map (a mouse drag) so the ground point (x, z) comes to the middle of the map. */
export async function centreOn(page: Page, x: number, z: number) {
  let prev = Infinity;
  let stuck = 0;
  for (let i = 0; i < 12; i++) {
    const v = await village(page);
    const box = await mapBox(page);
    const [sx, sy] = groundPx(v, x, z);
    const dx = box.width / 2 - sx;
    const dy = box.height / 2 - sy;
    // close enough: a drag shorter than ~30 px may count as a tap and walk the chibi into a building (2026-12-08)
    if (Math.hypot(dx, dy) < 30) return;
    // no progress (the view is at the forest edge): stop
    if (Math.hypot(dx, dy) > prev - 4) stuck++;
    if (stuck >= 2) return;
    prev = Math.hypot(dx, dy);
    const step = Math.min(1, 300 / Math.hypot(dx, dy));
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    for (let k = 1; k <= 8; k++) await page.mouse.move(cx + (dx * step * k) / 8, cy + (dy * step * k) / 8);
    await page.mouse.up();
    await page.waitForTimeout(300);
  }
}
/** Zooms with the zoom buttons until the zoom level is about `p` (0 … 1). */
export async function zoomTo(page: Page, p: number) {
  for (let i = 0; i < 60; i++) {
    const z = (await village(page)).zoom as number;
    // the ends (0 %, 100 %): until the button is disabled; otherwise within 4 %
    if (p > 0 && p < 1 && Math.abs(z - p) < 0.04) return;
    const btn = page.getByRole('button', { name: z < p ? 'Phóng to' : 'Thu nhỏ' });
    if (!(await btn.isEnabled())) return;
    await btn.click();
    await page.waitForTimeout(120);
  }
}

/** "Chỉ đường" → "Công viên" → "Quảng trường": the chibi walks to the plaza (when not there yet). */
export async function toPlaza(page: Page) {
  const v = await village(page);
  if (Math.hypot(v.player.x - v.spawn.x, v.player.z - v.spawn.z) < 1.5) return;
  await page.getByRole('button', { name: 'Chỉ đường', exact: true }).click();
  await page.getByRole('menu', { name: 'Chỉ đường' }).getByRole('menuitem', { name: 'Công viên' }).click();
  await page.getByRole('menu', { name: 'Công viên' }).getByRole('menuitem', { name: 'Quảng trường' }).click();
  await page.waitForTimeout(500);
  await waitStill(page, 60_000);
}


/** Is the ground point (x, z) drawn under a building on screen now? (a mouse over it highlights that building, AC-4.5) */
export async function overBuilding(page: Page, x: number, z: number): Promise<string | null> {
  const v = await village(page);
  const [sx, sy] = groundPx(v, x, z);
  const box = await mapBox(page);
  await page.mouse.move(box.x + sx, box.y + sy);
  await page.waitForTimeout(250);
  const h = (await village(page)).highlight ?? null;
  await page.mouse.move(box.x + 2, box.y + box.height - 2);
  return h;
}
