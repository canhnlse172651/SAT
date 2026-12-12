/* eslint-disable @typescript-eslint/no-explicit-any -- IT scripts read untyped API JSON */
// Shared steps of the IT-H (Bài thi ↔ Lớp ↔ Tài khoản) and IT-I (smoke) scripts. Preconditions go through the REAL module
// APIs (001 students, 002 curricula / lessons, 003 classes, 005 sets, 006 exams) or the dev helpers the IT brief allows
// (/api/dev/session, /clock, /outbox, /throttles, /classes/reminders/run). Not a test file.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { type Browser, type BrowserContext, type Page, expect, test } from '@playwright/test';

export const PORT = process.env.IT_PORT ?? '4180';
export const ORIGIN = `http://127.0.0.1:${PORT}`;
export const GROUP = process.env.IT_GROUP ?? 'IT-H';
export const GV_VIEW = { width: 1280, height: 800 };
export const HV_VIEW = { width: 390, height: 844 };
export const MIN = 60_000;
export const HOUR = 60 * MIN;
export const DAY = 24 * HOUR;

let seq = 0;
export const uid = () =>
  `${Date.now().toString(36)}${(seq++).toString(36)}${Math.random().toString(36).slice(2, 5)}`;
export const pid = (p = 'x') => `${p}${uid()}`.slice(0, 40);

/* ---------- evidence ---------- */

export async function shot(page: Page, tc: string, n: number | string) {
  const dir = join(
    process.cwd(),
    'combine-module-test',
    'IT-001-to-006',
    'test-results',
    GROUP,
    'shots',
  );
  mkdirSync(dir, { recursive: true });
  await page
    .screenshot({ path: join(dir, `${tc}-${n}.png`), fullPage: true })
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
  expect(r.status < 300, `${method} ${path}: ${r.status} ${JSON.stringify(r.body)}`).toBeTruthy();
  return r.body as T;
}

/* ---------- sessions ---------- */

const opened: BrowserContext[] = [];
export async function signIn(
  page: Page,
  data: { role: 'GV' | 'HV'; userId?: string; workspaceId?: string },
) {
  const res = await page.request.post('/api/dev/session', { data, headers: { Origin: ORIGIN } });
  expect(res.status(), await res.text()).toBe(201);
  return res.json();
}
export async function newPage(browser: Browser, viewport = GV_VIEW) {
  const ctx = await browser.newContext({ viewport, baseURL: ORIGIN });
  opened.push(ctx);
  return { ctx, page: await ctx.newPage() };
}
/** The seed GV (Cô Lan), 1280 × 800. */
export async function gvPage(browser: Browser) {
  const p = await newPage(browser, GV_VIEW);
  await signIn(p.page, { role: 'GV' });
  return p;
}
/** An HV (by id), 390 × 844. */
export async function hvPage(browser: Browser, userId: string) {
  const p = await newPage(browser, HV_VIEW);
  await signIn(p.page, { role: 'HV', userId });
  return p;
}
/** Signs the GV in again when the moved clock expired the 8 h session (the "Đăng nhập lại GV … nếu hết hạn" step). */
export async function ensureGv(page: Page) {
  const r = await page.request.get('/api/session');
  if (r.status() !== 200) await signIn(page, { role: 'GV' });
}

/** Ids of the seeded HV hv1…hv3 of Cô Lan's workspace. */
export async function seedHv(gv: Page): Promise<{ hv1: string; hv2: string; hv3: string }> {
  const res = await api<any>(gv, 'GET', '/api/students?limit=100');
  const by = (e: string) => {
    const s = res.items.find((x: any) => x.email === e);
    expect(s, `seed student ${e}`).toBeTruthy();
    return s.id as string;
  };
  return { hv1: by('hv1@sat.dev'), hv2: by('hv2@sat.dev'), hv3: by('hv3@sat.dev') };
}

/* ---------- time ---------- */

/** The server clock (public dev endpoint: a zero move answers the current server time). */
export async function serverNow(page: Page): Promise<Date> {
  const r = await api<{ now: string }>(page, 'POST', '/api/dev/clock', { advanceMs: 0 });
  return new Date(r.now);
}
/** A VN wall time as an instant: vn('2026-10-31', '09:00:00'). */
export const vn = (day: string, hms: string) =>
  new Date(`${day}T${hms.length === 5 ? `${hms}:00` : hms}+07:00`);
/**
 * Moves the server clock FORWARD so it reads `at` (the "POST /api/dev/clock {advanceMs: tới …}" step). Never backwards:
 * Mongo createdAt is wall-clock time, so a server clock earlier than real time makes membership / order checks flip.
 */
export async function clockTo(page: Page, at: Date) {
  const now = await serverNow(page);
  const ms = at.getTime() - now.getTime();
  expect(ms, `clock moves forward to ${at.toISOString()}`).toBeGreaterThan(0);
  await api(page, 'POST', '/api/dev/clock', { advanceMs: ms });
}
export const resetClock = (page: Page) => call(page, 'DELETE', '/api/dev/clock');

/* ---------- 002 content ---------- */

type Opt = { text: string; correct?: boolean };
export const mcq = (prompt: string, opts: Opt[], extra: Record<string, unknown> = {}) => ({
  id: pid('q'),
  type: 'mcq',
  prompt,
  image: null,
  explanation: '',
  multi: false,
  options: opts.map((o) => ({ id: pid('o'), text: o.text, image: null, correct: !!o.correct })),
  points: 1,
  ...extra,
});
/** The standard IT exam: Câu 1 你好? (A Xin chào ✓, B Tạm biệt, giải thích), Câu 2 谢谢? (A Cảm ơn ✓, B Xin lỗi). */
export const stdExam = () => ({
  instructions: '',
  stepId: null,
  questions: [
    mcq('你好?', [{ text: 'Xin chào', correct: true }, { text: 'Tạm biệt' }], {
      explanation: '你好 = xin chào',
    }),
    mcq('谢谢?', [{ text: 'Cảm ơn', correct: true }, { text: 'Xin lỗi' }]),
  ],
});
/** 4 MCQs worth 5 / 2 / 2 / 1, A correct (smoke content). */
export const fourQ = (stepId: string | null = null) => ({
  instructions: '',
  stepId,
  questions: [5, 2, 2, 1].map((pts, k) =>
    mcq(`Câu ${k + 1}: 你好?`, [{ text: 'A. Xin chào', correct: true }, { text: 'B. Tạm biệt' }], {
      points: pts,
    }),
  ),
});

async function itemVersion(gv: Page, lesson: string, item: string): Promise<number> {
  const l = await api<any>(gv, 'GET', `/api/lessons/${lesson}`);
  return l.items.find((i: any) => i.id === item).version;
}
export async function publishItem(
  gv: Page,
  lesson: string,
  section: 'lesson' | 'exercise',
  title: string,
  content: unknown,
) {
  const id = (
    await api<{ itemId: string }>(gv, 'POST', `/api/lessons/${lesson}/items`, { section })
  ).itemId;
  await api(gv, 'POST', `/api/lessons/${lesson}/items/${id}/publish`, {
    expectedVersion: await itemVersion(gv, lesson, id),
    title,
    content,
  });
  return id;
}
export const stepContent = () => ({
  goal: '',
  blocks: [{ id: 't', type: 'text', html: '<p>你好 nǐ hǎo — Xin chào</p>' }],
});

/** Giáo trình "<name>" (HSK1) with "Bài 1 · 你好" Đã xuất bản (step "Chào hỏi"; optional published set). */
export async function curriculum(
  gv: Page,
  name: string,
  opts: { set?: any; setTitle?: string } = {},
) {
  const cur = (await api<{ id: string }>(gv, 'POST', '/api/curricula', { name, hsk: 1 })).id;
  const lesson = (
    await api<{ id: string }>(gv, 'POST', `/api/curricula/${cur}/lessons`, { name: 'Bài 1 · 你好' })
  ).id;
  const step = await publishItem(gv, lesson, 'lesson', 'Chào hỏi', stepContent());
  const set = opts.set
    ? await publishItem(gv, lesson, 'exercise', opts.setTitle ?? 'Bộ 1 · Chào hỏi', opts.set)
    : null;
  const l = await api<any>(gv, 'GET', `/api/lessons/${lesson}`);
  await api(gv, 'POST', `/api/lessons/${lesson}/publish`, {
    expectedVersion: l.version,
    itemIds: [],
  });
  return { cur, lesson, step, set };
}

/* ---------- 003 classes (tracked for clean-up) ---------- */

const created: { id: string; gv: Page }[] = [];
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
    createKey: crypto.randomUUID(),
  });
  created.push({ id: c.id, gv });
  return { id: c.id, name };
}
/** Clean-up: the seeded HV leave the classes of this test, so S01 / S07 of the next test show only its own data. */
async function releaseSeeded(browser: Browser) {
  if (!created.length) return;
  const ctx = await browser.newContext({ baseURL: ORIGIN });
  const page = await ctx.newPage();
  try {
    await signIn(page, { role: 'GV' });
    const ids = await seedHv(page);
    for (const c of created.splice(0)) {
      await call(page, 'POST', `/api/classes/${c.id}/reopen`);
      for (const s of Object.values(ids))
        await call(page, 'DELETE', `/api/classes/${c.id}/students/${s}`);
    }
  } finally {
    await ctx.close();
  }
}

/* ---------- 006 exams ---------- */

export async function scheduledExam(
  gv: Page,
  o: {
    name: string;
    classIds: string[];
    opensAt: Date;
    dur: number;
    closesAt: Date;
    content?: any;
  },
) {
  const content = o.content ?? stdExam();
  const d = await api<any>(gv, 'POST', '/api/exams', {
    name: o.name,
    content,
    classIds: o.classIds,
    opensAt: null,
    durationMin: null,
    closesAt: null,
  });
  await api(gv, 'POST', `/api/exams/${d.id}/schedule`, {
    expectedVersion: d.version,
    name: o.name,
    content,
    classIds: o.classIds,
    opensAt: o.opensAt.toISOString(),
    durationMin: o.dur,
    closesAt: o.closesAt.toISOString(),
  });
  return { id: d.id as string, name: o.name };
}

/* ---------- screens ---------- */

export const S01 = '/hv';
export const S02 = (cls: string) => `/hv/lop/${cls}`;
export const S07 = '/hv/bai-thi';
export const S08 = (id: string) => `/hv/bai-thi/${id}`;
export const T04 = (cls: string) => `/gv/lop-hoc/${cls}`;
export const T10 = '/gv/bai-thi';
export const T11 = '/gv/hoc-vien';
export const T16 = (id: string, cls?: string) =>
  `/gv/bai-thi/${id}/ket-qua${cls ? `?lop=${cls}` : ''}`;
export const T22 = (id: string) => `/gv/bai-thi/${id}`;

/** The S07 card of an exam. */
export const card = (hv: Page, name: string) =>
  hv.locator('article', { has: hv.getByRole('heading', { name }) });
/** S08 / lobby: pick an option of the current question by its text. */
export async function pick(hv: Page, n: number, text: string) {
  await hv
    .getByRole('navigation', { name: 'Bảng số câu' })
    .getByRole('button', { name: new RegExp(`^Câu ${n} · `) })
    .click();
  await hv
    .getByRole('button', { name: new RegExp(text) })
    .or(hv.getByText(text, { exact: true }))
    .first()
    .click();
}
export const savedLine = (hv: Page) => hv.getByText(/^Đã lưu lúc \d\d:\d\d:\d\d$/);
export const a05 = (page: Page) => page.locator('[data-screen="A05"]');

/** S07 → "Vào thi" → lobby → "Bắt đầu làm bài" → S08 with its timer. */
export async function startOnScreen(hv: Page, name: string) {
  await hv.goto(S07);
  await card(hv, name).getByRole('button', { name: 'Vào thi' }).click();
  await hv.getByRole('button', { name: 'Bắt đầu làm bài' }).click();
  await expect(hv.getByRole('timer', { name: 'Thời gian còn lại' })).toBeVisible();
}
/** S08: "Nộp bài" then "Nộp bài" in the confirmation. */
export async function submitOnScreen(hv: Page) {
  await hv.getByRole('button', { name: 'Nộp bài' }).click();
  await hv.getByRole('alertdialog').getByRole('button', { name: 'Nộp bài' }).click();
}
/** A01 with email + password. */
export async function uiLogin(page: Page, email: string, password: string) {
  await page.goto('/dang-nhap');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Mật khẩu', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
}
/** The password of the last activation / new-password mail of `to` ("Mật khẩu: …"). */
export async function mailedPassword(page: Page, to: string, tag = 'activation') {
  let pw = '';
  await expect
    .poll(
      async () => {
        const r = await api<any>(
          page,
          'GET',
          `/api/dev/outbox?to=${encodeURIComponent(to)}&tag=${tag}`,
        );
        const m = r.emails
          .map((e: any) => /Mật khẩu(?: mới)?:\s*(\S+)/.exec(e.text ?? '')?.[1])
          .filter(Boolean);
        pw = m[m.length - 1] ?? '';
        return pw;
      },
      { timeout: 20_000 },
    )
    .not.toBe('');
  return pw;
}
/** A new HV of the seed workspace, activated (waits for "Đã kích hoạt"). */
export async function activatedStudent(gv: Page, displayName: string, email: string) {
  const s = await api<{ id: string }>(gv, 'POST', '/api/students', { displayName, email });
  await api(gv, 'POST', `/api/students/${s.id}/activate`);
  await expect
    .poll(async () => (await api<any>(gv, 'GET', `/api/students/${s.id}`)).status, {
      timeout: 20_000,
    })
    .toBe('active');
  return s.id;
}

/** Registers in every script: clock back to real time, seeded HV released, contexts closed. */
export function useItCleanup() {
  test.afterEach(async ({ browser }) => {
    const ctx = await browser.newContext({ baseURL: ORIGIN });
    const page = await ctx.newPage();
    await signIn(page, { role: 'GV' });
    await resetClock(page);
    await ctx.close();
    await releaseSeeded(browser);
    for (const c of opened.splice(0)) await c.close().catch(() => undefined);
  });
}
