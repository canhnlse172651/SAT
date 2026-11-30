/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API / data-attribute JSON */
// Shared steps of the 022 QA scripts (S31 topic stories), set up as test-cases.md "Dữ liệu và tài khoản dùng chung" says.
// Not a test file.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { type Browser, type BrowserContext, type Page, chromium, expect } from '@playwright/test';

export const ORIGIN = 'http://127.0.0.1:4173';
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
    await ctx.addInitScript(() => {
      const w = window as any;
      w.__spoken = [];
      const voices = [{ name: 'Test zh', lang: 'zh-CN', default: false, localService: true, voiceURI: 'zh' }];
      const listeners: any[] = [];
      const synth = {
        speaking: false,
        pending: false,
        paused: false,
        getVoices: () => voices,
        speak(u: any) {
          w.__spoken.push({ text: u.text, rate: u.rate, lang: u.voice?.lang });
          synth.speaking = true;
          u.onstart?.({});
          setTimeout(() => {
            synth.speaking = false;
            u.onend?.({});
          }, 400);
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
    });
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
      const wrong = page.locator('.conv-option:not([data-right="true"])[data-state="open"]').first();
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
  const frames: { t: number; phase: string; at: string; a: any; panel: string }[] = [];
  const t0 = Date.now();
  let k = 0;
  while (Date.now() - t0 < timeout) {
    const st = await story(page).catch(() => ({}) as any);
    const a = await anchors(page).catch(() => ({}));
    const panel = (await page.locator('.story-panel').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
    frames.push({ t: Date.now() - t0, phase: st.phase, at: st.at, a, panel });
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
  const ok = page.getByRole('button', { name: 'Tôi đã hiểu' });
  await ok.waitFor({ timeout: 6000 }).then(() => ok.click()).catch(() => undefined);
  const box = page.getByRole('dialog', { name: 'Nhiệm vụ hôm nay' });
  if (await box.isVisible().catch(() => false)) await page.keyboard.press('Escape');
}
export async function village(page: Page): Promise<any> {
  const raw = await page.locator('[data-village]').first().getAttribute('data-village');
  return JSON.parse(raw ?? '{}');
}
