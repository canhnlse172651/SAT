/* eslint-disable @typescript-eslint/no-explicit-any -- IT scripts read untyped API JSON */
// IT-J (scoring & leaderboard end-to-end) shared steps. Data set-up goes through the REAL module APIs (001 students,
// 002 curricula, 003 classes / deadlines / visibility / members, 005 learner submit, 006 exams). The steps under test
// drive the real screens S05 / S08 (submissions), S09 and T04 tab "Xếp hạng" (results). No dev stand-in for submissions.
// Selectors follow the module QA helpers (specs/00{3,5,6,8}-*/testing/e2e/helpers.ts). Not a test file.
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  type Browser,
  type BrowserContext,
  type Locator,
  type Page,
  expect,
  request,
  test,
} from '@playwright/test';

export const PORT = Number(process.env.IT_PORT ?? 4180);
export const ORIGIN = `http://127.0.0.1:${PORT}`;
export const GV_VIEW = { width: 1280, height: 800 };
export const HV_VIEW = { width: 390, height: 844 };
export const MIN = 60_000;
export const HOUR = 60 * MIN;
export const DAY = 24 * HOUR;

let seq = 0;
export const uid = () =>
  `${Date.now().toString(36)}${(seq++).toString(36)}${Math.random().toString(36).slice(2, 5)}`;

/* ---------- evidence ---------- */

const SHOTS = resolve('combine-module-test/IT-001-to-006/test-results/IT-J/shots');
export async function shot(page: Page, tc: string, n: number | string) {
  mkdirSync(SHOTS, { recursive: true });
  await page
    .screenshot({ path: resolve(SHOTS, `${tc}-${n}.png`), fullPage: true })
    .catch(() => undefined);
}

/* ---------- raw API ---------- */

export async function call(
  page: Page,
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  path: string,
  data?: unknown,
) {
  const res = await page.request.fetch(path, {
    method,
    headers: { Origin: ORIGIN },
    ...(data === undefined ? {} : { data: data as any }),
  });
  const text = await res.text();
  let body: any = text;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    /* text */
  }
  return { status: res.status(), body };
}
export async function api<T = any>(
  page: Page,
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  path: string,
  data?: unknown,
): Promise<T> {
  const r = await call(page, method, path, data);
  expect(
    r.status < 300,
    `${method} ${path}: ${r.status} ${typeof r.body === 'string' ? r.body : JSON.stringify(r.body)}`,
  ).toBeTruthy();
  return r.body as T;
}

/* ---------- contexts / sessions ---------- */

const opened: BrowserContext[] = [];
export async function newCtx(browser: Browser, viewport: { width: number; height: number }) {
  const ctx = await browser.newContext({ viewport, baseURL: ORIGIN });
  opened.push(ctx);
  return ctx;
}
export async function signIn(
  page: Page,
  data: { role: 'GV' | 'HV'; userId?: string; workspaceId?: string },
) {
  const res = await page.request.post('/api/dev/session', { data, headers: { Origin: ORIGIN } });
  expect(res.status(), await res.text()).toBe(201);
  return res.json();
}
/** GV Cô Lan (seed), 1280 × 800. */
export async function gvPage(browser: Browser) {
  const ctx = await newCtx(browser, GV_VIEW);
  const page = await ctx.newPage();
  await signIn(page, { role: 'GV' });
  return page;
}
/** An HV by id, 390 × 844. */
export async function hvPage(browser: Browser, userId: string) {
  const ctx = await newCtx(browser, HV_VIEW);
  const page = await ctx.newPage();
  await signIn(page, { role: 'HV', userId });
  return page;
}
export const relogin = (page: Page, role: 'GV' | 'HV', userId?: string) =>
  signIn(page, userId ? { role, userId } : { role });

/** Real sign-in through A01 (email + password) on a page already showing A01. */
export async function loginA01(page: Page, email: string, password: string) {
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Mật khẩu', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
}

/** GV Cô Lan signs in again through A01 (after the 8 h GV session expired on a moved clock). */
export async function gvA01(page: Page, path?: string) {
  await page.context().clearCookies();
  await call(page, 'DELETE', '/api/dev/throttles');
  await page.goto(path ?? '/dang-nhap');
  await expect(page.locator('[data-screen="A01"]')).toBeVisible();
  await loginA01(page, 'lan@sat.dev', 'LanHSK2026');
  await expect(page.locator('[data-screen="A01"]')).toHaveCount(0, { timeout: 15_000 });
}

/** Every test: close the contexts it opened and put the server clock back to real time. */
export function itHooks() {
  test.afterEach(async ({ browser }) => {
    for (const c of opened.splice(0)) await c.close().catch(() => undefined);
    const ctx = await browser.newContext({ baseURL: ORIGIN });
    const page = await ctx.newPage();
    await signIn(page, { role: 'GV' }).catch(() => undefined);
    await call(page, 'DELETE', '/api/dev/clock');
    await call(page, 'DELETE', '/api/dev/throttles');
    await ctx.close();
  });
}

/* ---------- seed HV ---------- */

export const HV_NAMES = { hv1: 'Học viên Một', hv2: 'Học viên Hai', hv3: 'Học viên Ba' } as const;
export async function seeded(gv: Page): Promise<{ hv1: string; hv2: string; hv3: string }> {
  const by = async (e: string) => {
    const res = await api<any>(gv, 'GET', `/api/students?q=${encodeURIComponent(e)}`);
    const s = res.items.find((x: any) => x.email === e);
    expect(s, `seed student ${e}`).toBeTruthy();
    return s.id as string;
  };
  return {
    hv1: await by('hv1@sat.dev'),
    hv2: await by('hv2@sat.dev'),
    hv3: await by('hv3@sat.dev'),
  };
}
/** New student (001); `activate` waits for "Đã kích hoạt" (or "Gửi email thất bại" for a refused address). */
export async function newStudent(
  gv: Page,
  displayName: string,
  email: string,
  opts: { activate?: boolean } = {},
) {
  const s = await api<{ id: string }>(gv, 'POST', '/api/students', { displayName, email });
  if (opts.activate) {
    await api(gv, 'POST', `/api/students/${s.id}/activate`);
    await expect
      .poll(async () => (await api<any>(gv, 'GET', `/api/students/${s.id}`)).status, {
        timeout: 20_000,
      })
      .toBe(email.endsWith('.invalid') ? 'failed' : 'active');
  }
  return s.id;
}

/* ---------- clock ---------- */

/** A VN wall-clock time "YYYY-MM-DD HH:mm[:ss]" as a Date. */
export const vn = (s: string) =>
  new Date(`${s.replace(' ', 'T')}${s.length <= 16 ? ':00' : ''}+07:00`);
export async function serverNow(page: Page): Promise<Date> {
  for (const p of ['/api/exams', '/api/learn/exams']) {
    const r = await call(page, 'GET', p);
    if (r.status === 200 && r.body?.serverNow) return new Date(r.body.serverNow);
  }
  // The page's session expired (moved clock): ask with a fresh GV session — never the HTTP Date (real time).
  const ctx = await request.newContext({ baseURL: ORIGIN, extraHTTPHeaders: { Origin: ORIGIN } });
  try {
    expect((await ctx.post('/api/dev/session', { data: { role: 'GV' } })).status()).toBe(201);
    const r = await ctx.get('/api/exams');
    expect(r.status()).toBe(200);
    return new Date((await r.json()).serverNow);
  } finally {
    await ctx.dispose();
  }
}
export const advanceClock = (page: Page, ms: number) =>
  api(page, 'POST', '/api/dev/clock', { advanceMs: Math.round(ms) });
export const resetClock = (page: Page) => call(page, 'DELETE', '/api/dev/clock');
/** Moves the server clock (from real time) so that it reads `when` (VN "YYYY-MM-DD HH:mm[:ss]"). */
export async function clockTo(page: Page, when: string) {
  await resetClock(page);
  const now = await serverNow(page);
  await advanceClock(page, vn(when).getTime() - now.getTime());
}
/** Precondition "Đồng hồ máy chủ đã dời về …": GV Cô Lan's page, clock set, GV session started at that time. */
export async function gvAt(browser: Browser, when: string) {
  const gv = await gvPage(browser);
  await clockTo(gv, when);
  await signIn(gv, { role: 'GV' });
  return gv;
}
/** Moves the server clock forward to `when` from its current (moved) time. */
export async function clockForwardTo(page: Page, when: string) {
  const now = await serverNow(page);
  const ms = vn(when).getTime() - now.getTime();
  expect(ms, `clock forward to ${when}`).toBeGreaterThan(0);
  await advanceClock(page, ms);
}

/* ---------- 002: curricula ---------- */

const BANK: [string, string, string][] = [
  ['你好 nǐ hǎo nghĩa là gì?', 'Xin chào', 'Tạm biệt'],
  ['谢谢 xièxie nghĩa là gì?', 'Cảm ơn', 'Xin lỗi'],
  ['再见 zàijiàn nghĩa là gì?', 'Tạm biệt', 'Xin chào'],
  ['老师 lǎoshī nghĩa là gì?', 'Giáo viên', 'Học sinh'],
  ['学生 xuésheng nghĩa là gì?', 'Học sinh', 'Giáo viên'],
  ['朋友 péngyou nghĩa là gì?', 'Bạn bè', 'Gia đình'],
  ['中国 Zhōngguó nghĩa là gì?', 'Trung Quốc', 'Việt Nam'],
];
let qseq = 0;
const qid = (p: string) => `${p}${uid()}${(qseq++).toString(36)}`.slice(0, 40);
/** One-answer MCQs; question k is worth points[k]; option A (first) is always the correct one. */
export function mcqSet(points: number[]) {
  return {
    instructions: '',
    stepId: null,
    questions: points.map((p, k) => {
      const [prompt, a, b] = BANK[k % BANK.length]!;
      return {
        id: qid('q'),
        type: 'mcq',
        prompt: `Câu ${k + 1}: ${prompt}`,
        image: null,
        explanation: `Đáp án đúng: ${a}.`,
        multi: false,
        options: [
          { id: qid('o'), text: a, image: null, correct: true },
          { id: qid('o'), text: b, image: null, correct: false },
        ],
        points: p,
      };
    }),
  };
}
export const P5221 = [5, 2, 2, 1];

export interface SetSpec {
  title: string;
  points?: number[];
}
export interface LessonSpec {
  name: string;
  step?: string;
  sets: SetSpec[];
}
export interface Built {
  cur: string;
  name: string;
  lessons: { id: string; name: string; sets: { id: string; title: string; content: any }[] }[];
  /** set by title */
  set: (title: string) => { id: string; title: string; content: any; lesson: string };
}
async function itemVersion(gv: Page, lesson: string, item: string): Promise<number> {
  const l = await api<any>(gv, 'GET', `/api/lessons/${lesson}`);
  return l.items.find((i: any) => i.id === item).version;
}
/** A published curriculum (HSK1): each Bài published with its (optional) step and its published sets. */
export async function curriculum(gv: Page, name: string, lessons: LessonSpec[]): Promise<Built> {
  const cur = (await api<{ id: string }>(gv, 'POST', '/api/curricula', { name, hsk: 1 })).id;
  const out: Built['lessons'] = [];
  for (const l of lessons) {
    const les = (
      await api<{ id: string }>(gv, 'POST', `/api/curricula/${cur}/lessons`, { name: l.name })
    ).id;
    if (l.step) {
      const st = (
        await api<{ itemId: string }>(gv, 'POST', `/api/lessons/${les}/items`, {
          section: 'lesson',
        })
      ).itemId;
      await api(gv, 'POST', `/api/lessons/${les}/items/${st}/publish`, {
        expectedVersion: await itemVersion(gv, les, st),
        title: l.step,
        content: {
          goal: '',
          blocks: [{ id: 't', type: 'text', html: '<p>你好 nǐ hǎo — Xin chào</p>' }],
        },
      });
    }
    const sets: Built['lessons'][number]['sets'] = [];
    for (const s of l.sets) {
      const id = (
        await api<{ itemId: string }>(gv, 'POST', `/api/lessons/${les}/items`, {
          section: 'exercise',
        })
      ).itemId;
      await api(gv, 'POST', `/api/lessons/${les}/items/${id}/publish`, {
        expectedVersion: await itemVersion(gv, les, id),
        title: s.title,
        content: mcqSet(s.points ?? P5221),
      });
      const item = (await api<any>(gv, 'GET', `/api/lessons/${les}`)).items.find(
        (i: any) => i.id === id,
      );
      sets.push({ id, title: s.title, content: item.content });
    }
    const fresh = await api<any>(gv, 'GET', `/api/lessons/${les}`);
    await api(gv, 'POST', `/api/lessons/${les}/publish`, {
      expectedVersion: fresh.version,
      itemIds: [],
    });
    out.push({ id: les, name: l.name, sets });
  }
  return {
    cur,
    name,
    lessons: out,
    set: (title: string) => {
      for (const l of out) {
        const s = l.sets.find((x) => x.title === title);
        if (s) return { ...s, lesson: l.id };
      }
      throw new Error(`no set ${title}`);
    },
  };
}
export const B1 = { name: 'Bài 1 · 你好', step: 'Chào hỏi', sets: [{ title: 'Bộ 1 · Chào hỏi' }] };
export const B2 = { name: 'Bài 2 · 谢谢', sets: [{ title: 'Bộ 2 · Cảm ơn' }] };

/* ---------- 003: classes ---------- */

export async function newClass(
  gv: Page,
  name: string,
  cur: string,
  studentIds: string[],
  startDate = '2026-10-26',
) {
  const c = await api<{ id: string }>(gv, 'POST', '/api/classes', {
    name,
    startDate,
    curriculumId: cur,
    studentIds,
    createKey: `itj-${uid()}`,
  });
  return c.id;
}
export const setDeadline = (gv: Page, cls: string, setId: string, date: string | null) =>
  api(gv, 'PUT', `/api/classes/${cls}/deadlines`, { target: { setId }, date });
export const endClass = (gv: Page, cls: string) => api(gv, 'POST', `/api/classes/${cls}/end`);

/* ---------- 006: exams ---------- */

export async function exam(
  gv: Page,
  o: {
    name: string;
    classIds: string[];
    opensAt: string;
    dur: number;
    closesAt: string;
    points?: number[];
  },
) {
  const content = mcqSet(o.points ?? P5221);
  const d = await api<any>(gv, 'POST', '/api/exams', {
    name: o.name,
    content,
    classIds: o.classIds,
    opensAt: null,
    durationMin: null,
    closesAt: null,
  });
  const ex = await api<any>(gv, 'POST', `/api/exams/${d.id}/schedule`, {
    expectedVersion: d.version,
    name: o.name,
    content,
    classIds: o.classIds,
    opensAt: vn(o.opensAt).toISOString(),
    durationMin: o.dur,
    closesAt: vn(o.closesAt).toISOString(),
  });
  const stored = (await api<any>(gv, 'GET', `/api/exams/${d.id}`)).content;
  return { id: d.id as string, name: o.name, content: stored, version: ex.version };
}

/* ---------- precondition submissions through the real 005 / 006 learner APIs ---------- */

const pickIds = (content: any, picks: string) =>
  Object.fromEntries(
    content.questions.map((q: any, k: number) => [
      q.id,
      { optionIds: [q.options[picks[k] === 'B' ? 1 : 0].id] },
    ]),
  );
/** Real 005 start + submit; picks "AABA" = option per question. */
export async function apiSubmitSet(
  hv: Page,
  cls: string,
  set: { id: string; content: any },
  picks: string,
) {
  const base = `/api/learn/classes/${cls}/sets/${set.id}`;
  const s = await call(hv, 'POST', `${base}/start`);
  expect(s.status, JSON.stringify(s.body)).toBeLessThan(300);
  const r = await call(hv, 'POST', `${base}/submit`, {
    submitKey: `k${uid()}xxxxxxxx`,
    answers: pickIds(set.content, picks),
  });
  expect(r.status, JSON.stringify(r.body)).toBeLessThan(300);
  return r.body;
}
/** Real 006 start + submit. */
export async function apiSubmitExam(hv: Page, ex: { id: string; content: any }, picks: string) {
  const holder = `h${uid()}xxxxxxxx`.slice(0, 40);
  const s = await call(hv, 'POST', `/api/learn/exams/${ex.id}/start`, { holder });
  expect(s.status, JSON.stringify(s.body)).toBe(200);
  const r = await call(hv, 'POST', `/api/learn/exams/${ex.id}/submit`, {
    holder,
    submitKey: `k${uid()}xxxxxxxx`,
    answers: pickIds(ex.content, picks),
  });
  expect(r.status, JSON.stringify(r.body)).toBe(200);
}

/* ---------- screens ---------- */

export const S02 = (cls: string) => `/hv/lop/${cls}`;
export const S05 = (cls: string, set: string) => `/hv/lop/${cls}/bai-tap/${set}`;
export const S06 = (cls: string, set: string) => `/hv/lop/${cls}/bai-tap/${set}/ket-qua`;
export const S11 = (cls: string, les: string) => `/hv/lop/${cls}/bai/${les}`;
export const S07 = '/hv/bai-thi';
export const S08R = (id: string) => `/hv/bai-thi/${id}?ket-qua=1`;
export const T04 = (cls: string, tab?: string) => `/gv/lop-hoc/${cls}${tab ? `?tab=${tab}` : ''}`;
export const T09 = (cur: string, les: string) => `/gv/giao-trinh/${cur}/bai/${les}/thu-cong`;
export const T10 = '/gv/bai-thi';
export const T11 = '/gv/hoc-vien';
export const T16 = (id: string, cls?: string) =>
  `/gv/bai-thi/${id}/ket-qua${cls ? `?lop=${cls}` : ''}`;
export const T22 = (id: string) => `/gv/bai-thi/${id}`;

/* ---------- S05 (HV): do a set like a user ---------- */

/** S11 tab Bài tập → the set's row → S05. */
export async function openSetFromS11(hv: Page, cls: string, lesson: string, title: string) {
  await hv.goto(`${S11(cls, lesson)}?tab=bai-tap`);
  await hv
    .locator('a.hv-row', {
      has: hv.locator('.hv-row__title', { hasText: new RegExp(`^${title}$`) }),
    })
    .click();
  await expect(hv.locator('[data-screen="S05"]')).toBeVisible();
}
/** On S05: "Bắt đầu làm", choose A/B per question, "Nộp bài" → "Nộp bài"; ends on S06. */
export async function answerAndSubmitSet(
  hv: Page,
  cls: string,
  set: { id: string; content: any },
  picks: string,
) {
  await hv.getByRole('button', { name: /^(Bắt đầu làm|Tiếp tục làm)$/ }).click();
  const qs = set.content.questions;
  for (let k = 0; k < qs.length; k++) {
    const p = picks[k] ?? 'A';
    const opt = qs[k].options[p === 'B' ? 1 : 0].text;
    await expect(hv.getByText(`Câu ${k + 1}/${qs.length}`, { exact: true })).toBeVisible();
    await hv.getByRole('radio', { name: new RegExp(`^${p}\\s*${opt}$`) }).check();
    if (k < qs.length - 1) await hv.getByRole('button', { name: 'Câu sau' }).click();
  }
  await hv.getByRole('button', { name: 'Nộp bài', exact: true }).click();
  await hv.getByRole('alertdialog').getByRole('button', { name: 'Nộp bài' }).click();
  await expect(hv).toHaveURL(new RegExp(`${S06(cls, set.id)}$`));
  await expect(hv.locator('[data-screen="S06"] .ex-review__score')).toBeVisible();
}
/** S11 → S05 → submit → S06. */
export async function doSetUI(
  hv: Page,
  cls: string,
  lesson: string,
  set: { id: string; title: string; content: any },
  picks: string,
) {
  await openSetFromS11(hv, cls, lesson, set.title);
  await answerAndSubmitSet(hv, cls, set, picks);
}
export const s06Score = (hv: Page) => hv.locator('[data-screen="S06"] .ex-review__score');

/* ---------- S07 / S08 (HV): take an exam like a user ---------- */

export const examCard = (hv: Page, name: string) =>
  hv.locator('article', { has: hv.getByRole('heading', { name }) });
/** S07 → "Vào thi" → "Bắt đầu làm bài" → S08 attempt. */
export async function enterExam(hv: Page, name: string) {
  await hv.goto(S07);
  await examCard(hv, name).getByRole('button', { name: 'Vào thi' }).click();
  await hv.getByRole('button', { name: 'Bắt đầu làm bài' }).click();
  await expect(hv.getByRole('timer', { name: 'Thời gian còn lại' })).toBeVisible();
}
/** On S08: answer question k (0-based) with A / B (picks may be shorter: rest left blank). */
export async function answerExam(hv: Page, ex: { content: any }, picks: string) {
  const qs = ex.content.questions;
  for (let k = 0; k < picks.length; k++) {
    const p = picks[k]!;
    if (p !== 'A' && p !== 'B') continue;
    await hv
      .getByRole('navigation', { name: 'Bảng số câu' })
      .getByRole('button', { name: new RegExp(`^Câu ${k + 1} · `) })
      .click();
    const opt = qs[k].options[p === 'B' ? 1 : 0].text;
    await hv.getByRole('radio', { name: new RegExp(`^${p}\\s*${opt}$`) }).check();
  }
}
/** S08 "Nộp bài" → dialog "Nộp bài"; ends on the S08 result. */
export async function submitExamUI(hv: Page) {
  await hv.getByRole('button', { name: 'Nộp bài', exact: true }).click();
  await hv.getByRole('alertdialog').getByRole('button', { name: 'Nộp bài' }).click();
  await expect(hv.locator('[data-screen="S08"] .xm-score')).toBeVisible({ timeout: 15_000 });
}
export async function doExamUI(hv: Page, ex: { name: string; content: any }, picks: string) {
  await enterExam(hv, ex.name);
  await answerExam(hv, ex, picks);
  await submitExamUI(hv);
}
export const s08Score = (hv: Page) => hv.locator('[data-screen="S08"] .xm-score');

/* ---------- S09 (HV) ---------- */

export async function settle(page: Page) {
  await expect(page.getByRole('button', { name: 'Làm mới' })).toBeEnabled({ timeout: 20_000 });
  await expect(page.locator('.skeleton, [class*="skeleton"]')).toHaveCount(0, { timeout: 20_000 });
}
/** S01 → bottom tab "Xếp hạng" → S09; the class is chosen in "Chọn lớp" when the picker shows. */
export async function openS09(hv: Page, cls?: string) {
  await hv.goto('/hv');
  await hv.getByRole('link', { name: 'Xếp hạng' }).first().click();
  await expect(hv.locator('[data-screen="S09"]')).toBeVisible();
  await expect(hv.locator('.rk-page .skeleton, .rk-page [class*="skeleton"]')).toHaveCount(0, {
    timeout: 20_000,
  });
  const picker = hv.getByRole('combobox', { name: 'Chọn lớp' });
  if (cls && (await picker.isVisible().catch(() => false))) {
    if ((await picker.inputValue()) !== cls) await picker.selectOption(cls);
  }
  await settle(hv);
}
export async function myScore(hv: Page) {
  await hv.getByRole('radio', { name: 'Điểm của tôi' }).click();
  await expect(summary(hv)).toBeVisible();
}
export async function rankingSeg(hv: Page) {
  await hv.getByRole('radio', { name: 'Xếp hạng' }).click();
  await settle(hv);
}
export async function refresh(page: Page) {
  await page.getByRole('button', { name: 'Làm mới' }).click();
  await settle(page);
}
export const summary = (hv: Page) => hv.getByRole('region', { name: 'Tóm tắt Điểm của tôi' });
export const cell = (hv: Page, label: string) =>
  summary(hv).locator('.rk-cell', { has: hv.getByText(label, { exact: true }) });
export const bigScore = (hv: Page) => summary(hv).locator('.rk-hero__big');
export const lessonGroup = (hv: Page, lesson: string) =>
  hv.getByRole('region', { name: lesson, exact: true });
export const setRow = (hv: Page, lesson: string, title: string) =>
  lessonGroup(hv, lesson).locator('.rk-row', {
    has: hv.locator('.rk-row__title', { hasText: new RegExp(`^${title}$`) }),
  });
export const examRow = (hv: Page, name: string) =>
  hv.locator('.rk-mine > .rk-row', { has: hv.locator('.rk-row__title', { hasText: name }) });
export const hiddenLine = (hv: Page) => hv.locator('.rk-mine .rk-line');

export async function expectSummary(
  hv: Page,
  s: {
    score?: string;
    rank?: string;
    avgEx?: string;
    nEx?: number;
    avgExam?: string;
    nExam?: number;
    submitted?: string;
    formula?: string;
  },
) {
  if (s.score !== undefined) await expect(bigScore(hv)).toHaveText(s.score);
  if (s.rank !== undefined) await expect(summary(hv).locator('.rk-hero__rank')).toHaveText(s.rank);
  if (s.avgEx !== undefined)
    await expect(cell(hv, 'TB bài tập').locator('.rk-cell__v')).toHaveText(s.avgEx);
  if (s.nEx !== undefined)
    await expect(cell(hv, 'TB bài tập')).toContainText(`${s.nEx} bộ được tính`);
  if (s.avgExam !== undefined)
    await expect(cell(hv, 'TB bài thi').locator('.rk-cell__v')).toHaveText(s.avgExam);
  if (s.nExam !== undefined)
    await expect(cell(hv, 'TB bài thi')).toContainText(`${s.nExam} bài thi được tính`);
  if (s.submitted !== undefined)
    await expect(cell(hv, 'Bộ bài tập đã nộp').locator('.rk-cell__v')).toHaveText(s.submitted);
  if (s.formula !== undefined) await expect(summary(hv)).toContainText(s.formula);
}
/** A row of "Điểm của tôi": its texts (status chips, points). */
export async function expectRow(row: Locator, texts: string[], right?: string) {
  await expect(row).toBeVisible();
  for (const t of texts) await expect(row).toContainText(t);
  if (right !== undefined) await expect(row.locator('.rk-row__pts')).toHaveText(right);
}

/** S09 "Xếp hạng" rows in order: podium (by place) then list → { name, rank, score, medal }. */
export async function boardRows(hv: Page) {
  await expect(hv.locator('.rk-page .skeleton')).toHaveCount(0);
  const out: { name: string; rank: string; score: string; medal: string; me: boolean }[] = [];
  const pods = hv.locator('.rk-pod');
  const podRows: ((typeof out)[number] & { k: number })[] = [];
  for (let i = 0; i < (await pods.count()); i++) {
    const p = pods.nth(i);
    const cls = (await p.getAttribute('class')) ?? '';
    const k = Number(/rk-pod--(\d)/.exec(cls)?.[1] ?? 0);
    const name = (await p.locator('.rk-pod__name').innerText()).trim();
    const no = (await p.locator('.rk-no').innerText()).trim();
    podRows.push({
      k,
      name: name.replace(/ \(bạn\)$/, ''),
      me: / \(bạn\)$/.test(name),
      rank: /\d+/.exec(no)?.[0] ?? '—',
      medal: /Vàng|Bạc|Đồng/.exec(no)?.[0] ?? '',
      score: (await p.locator('.rk-pod__pts').innerText()).replace(' điểm', '').trim(),
    });
  }
  podRows.sort((a, b) => a.k - b.k);
  out.push(...podRows.map(({ k: _k, ...r }) => r));
  const rows = hv.locator('.rk-lrow');
  for (let i = 0; i < (await rows.count()); i++) {
    const r = rows.nth(i);
    const name = (await r.locator('.rk-lrow__name').innerText()).trim();
    const no = (await r.locator('.rk-no').innerText()).trim();
    out.push({
      name: name.replace(/\s*Bạn$/, ''),
      me: /Bạn$/.test(name),
      rank: /\d+/.exec(no)?.[0] ?? '—',
      medal: /Vàng|Bạc|Đồng/.exec(no)?.[0] ?? '',
      score: (await r.locator('.rk-lrow__pts').innerText()).trim(),
    });
  }
  return out;
}
export const pin = (hv: Page) => hv.getByRole('link', { name: 'Vị trí của tôi' });

/* ---------- T04 (GV) ---------- */

export async function openRankingTab(gv: Page, cls: string) {
  await gv.goto(T04(cls));
  await gv.getByRole('tab', { name: 'Xếp hạng' }).click();
  await expect(gv.locator('[data-screen="T04-xep-hang"]')).toBeVisible();
  await settle(gv);
}
export async function tableRows(gv: Page) {
  const rows = gv.locator('.rk-tbl > tbody > tr:not(.rk-tbl__detail)');
  const out: {
    rank: string;
    name: string;
    locked: boolean;
    email: string;
    avgEx: string;
    avgExam: string;
    score: string;
    updated: string;
  }[] = [];
  for (let i = 0; i < (await rows.count()); i++) {
    const td = rows.nth(i).locator(':scope > td');
    out.push({
      rank: (await td.nth(0).innerText()).replace(/\D.*$/s, '').trim() || '—',
      name: (await td.nth(1).locator('.strong').innerText()).trim(),
      locked: (await td.nth(1).getByText('Đã khóa').count()) > 0,
      email: (await td.nth(2).innerText()).trim(),
      avgEx: (await td.nth(3).innerText()).trim(),
      avgExam: (await td.nth(4).innerText()).trim(),
      score: (await td.nth(5).innerText()).trim(),
      updated: (await td.nth(6).innerText()).trim(),
    });
  }
  return out;
}
export const tableRow = (gv: Page, name: string) =>
  gv.locator('.rk-tbl > tbody > tr', {
    has: gv.locator('.strong', { hasText: new RegExp(`^${name}$`) }),
  });
/** Expand "Chi tiết điểm của <name>" and return the detail row. */
export async function breakdown(gv: Page, name: string) {
  await gv.getByRole('button', { name: `Chi tiết điểm của ${name}` }).click();
  const d = gv.locator('.rk-tbl__detail');
  await expect(d.first()).toBeVisible();
  return d.first();
}

/** T04 tab "Nội dung": deadline popup of a set → day → "Áp dụng". */
export async function setDeadlineUI(gv: Page, label: string, day: string) {
  const field = gv.getByRole('button', { name: new RegExp(`^Hạn nộp ${escapeRe(label)}: `) });
  await field.click();
  const pop = gv.getByRole('dialog', { name: `Hạn nộp ${label}` });
  await expect(pop).toBeVisible();
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  for (let i = 0; i < 24; i++) {
    const caption = (await pop.getByText(/^Tháng \d+ năm \d+$/).textContent()) ?? '';
    const [, cm, cy] = /Tháng (\d+) năm (\d+)/.exec(caption)!.map(Number) as [
      number,
      number,
      number,
    ];
    const diff = (y - cy) * 12 + (m - cm);
    if (diff === 0) break;
    await pop.getByRole('button', { name: diff > 0 ? 'Tháng sau' : 'Tháng trước' }).click();
  }
  await pop.getByRole('button', { name: `${d} tháng ${m} năm ${y}`, exact: true }).click();
  await pop.getByRole('button', { name: 'Áp dụng' }).click();
}
export const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** "dd/MM/yyyy HH:mm" shown == the minute of `at` (read right after the event) or the minute before. */
export function nearMinute(shown: string, at: string) {
  const ms = (s: string) =>
    Date.parse(`${s.slice(6, 10)}-${s.slice(3, 5)}-${s.slice(0, 2)}T${s.slice(11, 16)}:00+07:00`);
  const d = ms(at) - ms(shown);
  return d >= 0 && d <= 60_000;
}
/** dd/MM/yyyy HH:mm VN of a Date. */
export function vnDateTime(d: Date) {
  const v = new Date(d.getTime() + 7 * HOUR).toISOString();
  return `${v.slice(8, 10)}/${v.slice(5, 7)}/${v.slice(0, 4)} ${v.slice(11, 16)}`;
}

/* ---------- shifted scenario day (time-of-day independent replays) ---------- */

/**
 * The TC data are written for "hôm nay = 30/10/2026". A script that moves the server clock to a time EARLIER than real time
 * makes server-side wall-clock timestamps (Mongo createdAt) disagree with the dev Clock, so such scripts use a scenario day
 * D = the VN calendar day after real now: 30/10/2026 → D, 31/10/2026 → D+1, 26/10/2026 → D−4, every label shifted alike.
 */
export function scenarioDay() {
  const base = Date.parse(`${new Date(Date.now() + 7 * HOUR).toISOString().slice(0, 10)}T00:00:00Z`) + DAY;
  const day = (o = 0) => new Date(base + o * DAY).toISOString().slice(0, 10);
  const dmy = (o = 0) => {
    const d = day(o);
    return `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}`;
  };
  return { day, dmy };
}
