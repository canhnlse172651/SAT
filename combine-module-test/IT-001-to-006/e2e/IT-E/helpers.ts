/* eslint-disable @typescript-eslint/no-explicit-any -- IT scripts read untyped API JSON */
// Shared steps of the IT-E / IT-G integration scripts (SAT modules 001–006). Preconditions go through the REAL module APIs
// (001 students, 002 curriculum items, 003 classes / deadlines / visibility, 005 learn API, 006 exams); no dev stand-ins
// of 002/005/006. Steps under test go through the screens. Not a test file.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import {
  type Browser,
  type BrowserContext,
  type Locator,
  type Page,
  expect,
  test,
} from '@playwright/test';

export const PORT = Number(process.env.IT_PORT ?? 4180);
export const ORIGIN = `http://127.0.0.1:${PORT}`;
export const GROUP = process.env.IT_GROUP ?? 'all';
export const GV_VIEW = { width: 1280, height: 800 };
export const HV_VIEW = { width: 390, height: 844 };
export const SEC = 1000;
export const MIN = 60 * SEC;
export const HOUR = 60 * MIN;
export const DAY = 24 * HOUR;

let seq = 0;
export const uid = () =>
  `${Date.now().toString(36)}${(seq++).toString(36)}${Math.random().toString(36).slice(2, 5)}`;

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

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export async function call(
  page: Page,
  method: Method,
  path: string,
  data?: unknown,
): Promise<{ status: number; body: any }> {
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
  method: Method,
  path: string,
  data?: unknown,
): Promise<T> {
  const r = await call(page, method, path, data);
  expect(r.status < 300, `${method} ${path}: ${r.status} ${JSON.stringify(r.body)}`).toBeTruthy();
  return r.body as T;
}

/* ---------- browser contexts and sessions ---------- */

const opened: BrowserContext[] = [];
export async function newCtx(browser: Browser, viewport = HV_VIEW) {
  const ctx = await browser.newContext({
    viewport,
    baseURL: ORIGIN,
    locale: 'vi-VN',
    timezoneId: 'Asia/Ho_Chi_Minh',
  });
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
/** Seeded GV (Cô Lan), 1280 × 800. */
export async function gvPage(browser: Browser) {
  const ctx = await newCtx(browser, GV_VIEW);
  const page = await ctx.newPage();
  await signIn(page, { role: 'GV' });
  return page;
}
/** An HV page (390 × 844) signed in by id. */
export async function hvPage(browser: Browser, userId: string) {
  const ctx = await newCtx(browser, HV_VIEW);
  const page = await ctx.newPage();
  acceptLeave(page);
  await signIn(page, { role: 'HV', userId });
  return page;
}
/** "Leave site?" (beforeunload) is confirmed like a user leaving; other dialogs are not expected. */
export function acceptLeave(page: Page) {
  page.on('dialog', (d) => void (d.type() === 'beforeunload' ? d.accept() : d.dismiss()));
}
export const createdClasses: string[] = [];
let testStart = 0;
/** A signed-out page. */
export async function blankPage(browser: Browser, viewport = HV_VIEW) {
  const ctx = await newCtx(browser, viewport);
  return ctx.newPage();
}
/** The GV session ends after 8 h of moved clock: sign the context in again. */
export const reloginGv = (gv: Page) => signIn(gv, { role: 'GV' });

/** A01 through the screen. */
export async function uiLogin(page: Page, email: string, password: string) {
  // A guarded screen redirects to A01 with returnTo by itself: wait for it before falling back to /dang-nhap.
  if (!/\/dang-nhap/.test(page.url()))
    await page.waitForURL(/\/dang-nhap/, { timeout: 5000 }).catch(() => page.goto('/dang-nhap'));
  const a01 = page.locator('[data-screen="A01"]');
  await a01.getByLabel('Email').waitFor();
  await a01.getByLabel('Email').fill(email);
  await a01.getByLabel('Mật khẩu', { exact: true }).fill(password);
  await a01.getByRole('button', { name: 'Đăng nhập' }).click();
}

/** Every script: close its contexts and put the server clock back to real time. */
export function useCleanup() {
  test.beforeEach(() => {
    testStart = Date.now();
  });
  test.afterEach(async ({ browser }) => {
    const ctx = await browser.newContext({ baseURL: ORIGIN });
    const page = await ctx.newPage();
    await signIn(page, { role: 'GV' }).catch(() => undefined);
    await call(page, 'DELETE', '/api/dev/clock');
    // Isolation of later sweeps in the same run: an ended class gets no reminder (003 AC-24.2).
    for (const id of createdClasses.splice(0))
      await call(page, 'POST', `/api/classes/${id}/end`).catch(() => undefined);
    await ctx.close();
    for (const c of opened.splice(0)) await c.close().catch(() => undefined);
  });
}

/* ---------- clock (Vietnam time) ---------- */

/** "2026-10-30T23:59:00" (VN) → Date. */
export const vn = (local: string) => new Date(`${local}+07:00`);
export async function resetClock(page: Page) {
  await call(page, 'DELETE', '/api/dev/clock');
}
/** Moves the server clock so that it reads `local` (VN) now. */
export async function clockTo(page: Page, local: string) {
  await resetClock(page);
  const ms = vn(local).getTime() - Date.now();
  expect(ms, `clockTo ${local} must be in the future`).toBeGreaterThan(0);
  await api(page, 'POST', '/api/dev/clock', { advanceMs: ms });
}
export const advanceClock = (page: Page, ms: number) =>
  api(page, 'POST', '/api/dev/clock', { advanceMs: ms });

/* ---------- mail ---------- */

/** The mailbox of `to` as this test case sees it: mails sent since the test started (one outbox per run). */
export async function outbox(page: Page, to: string, tag: string): Promise<any[]> {
  const all: any[] =
    (await api(page, 'GET', `/api/dev/outbox?to=${encodeURIComponent(to)}&tag=${tag}`)).emails ??
    [];
  return all.filter((m) => new Date(m.createdAt).getTime() >= testStart);
}
export const passwordIn = (mail: any) =>
  /^Mật khẩu(?: mới)?: (.+)$/m.exec(mail.text)?.[1]?.trim() ?? '';
/** Path of the "Làm bài ngay" button of a reminder. */
export const buttonPath = (mail: any) => {
  const href = /^Làm bài ngay: (\S+)$/m.exec(mail.text)?.[1] ?? '';
  return new URL(href).pathname + new URL(href).search;
};

/* ---------- 001 students ---------- */

export const SEED = { hv1: 'hv1@sat.dev', hv2: 'hv2@sat.dev', hv3: 'hv3@sat.dev' } as const;
export const SEED_NAMES = { hv1: 'Học viên Một', hv2: 'Học viên Hai', hv3: 'Học viên Ba' } as const;
export const SEED_PW = 'HocVien2026';
export async function studentByEmail(gv: Page, email: string): Promise<any> {
  const res = await api(gv, 'GET', `/api/students?q=${encodeURIComponent(email)}`);
  const s = res.items.find((x: any) => x.email === email);
  expect(s, `student ${email}`).toBeTruthy();
  return s;
}
export async function seedIds(gv: Page) {
  return {
    hv1: (await studentByEmail(gv, SEED.hv1)).id as string,
    hv2: (await studentByEmail(gv, SEED.hv2)).id as string,
    hv3: (await studentByEmail(gv, SEED.hv3)).id as string,
  };
}
/** A student added (T12 API) and, unless `activate: false`, activated; returns the activation password. */
export async function newStudent(
  gv: Page,
  displayName: string,
  email: string,
  opts: { activate?: boolean } = {},
) {
  const s = await api<{ id: string }>(gv, 'POST', '/api/students', { displayName, email });
  let password = '';
  if (opts.activate !== false) {
    await api(gv, 'POST', `/api/students/${s.id}/activate`);
    await expect
      .poll(async () => (await api(gv, 'GET', `/api/students/${s.id}`)).status, { timeout: 30_000 })
      .toBe('active');
    const mails = await outbox(gv, email, 'activation');
    password = passwordIn(mails[0]);
  }
  return { id: s.id, email, displayName, password };
}

/* ---------- 002 curriculum (Bài 1 · 你好, step "Chào hỏi", set "Bộ 1 · Chào hỏi") ---------- */

const pid = (p: string) => `${p}${uid()}`.slice(0, 40);
export const mcq = (
  prompt: string,
  opts: { text: string; correct?: boolean }[],
  explanation = '',
) => ({
  id: pid('q'),
  type: 'mcq',
  prompt,
  image: null,
  explanation,
  multi: false,
  options: opts.map((o) => ({ id: pid('o'), text: o.text, image: null, correct: !!o.correct })),
  points: 1,
});
export const SET_TITLE = 'Bộ 1 · Chào hỏi';
export const LESSON = 'Bài 1 · 你好';
export const INSTRUCTIONS = 'Chọn đáp án đúng cho mỗi câu.';
export const set2q = () => ({
  instructions: INSTRUCTIONS,
  stepId: null,
  questions: [
    mcq('你好?', [{ text: 'Xin chào', correct: true }, { text: 'Tạm biệt' }]),
    mcq('谢谢?', [{ text: 'Cảm ơn', correct: true }, { text: 'Xin lỗi' }]),
  ],
});
export const set1q = () => ({
  instructions: '',
  stepId: null,
  questions: [mcq('谢谢?', [{ text: 'Cảm ơn', correct: true }, { text: 'Xin lỗi' }])],
});

async function addPublished(
  gv: Page,
  les: string,
  section: 'lesson' | 'exercise',
  title: string,
  content: unknown,
) {
  const { itemId } = await api<{ itemId: string }>(gv, 'POST', `/api/lessons/${les}/items`, {
    section,
  });
  const l = await api(gv, 'GET', `/api/lessons/${les}`);
  const v = l.items.find((i: any) => i.id === itemId).version;
  await api(gv, 'POST', `/api/lessons/${les}/items/${itemId}/publish`, {
    expectedVersion: v,
    title,
    content,
  });
  return itemId;
}
const stepContent = (text: string) => ({
  goal: '',
  blocks: [{ id: 't', type: 'text', html: `<p>${text}</p>` }],
});

/** "HSK1 Giao tiếp IT-<code>" with Bài 1 · 你好 (step "Chào hỏi" [+ "Cảm ơn"], set "Bộ 1 · Chào hỏi" [+ "Bộ 2 · Cảm ơn"]). */
export async function curriculum(
  gv: Page,
  code: string,
  opts: { step2?: boolean; set2?: boolean; noSet?: boolean } = {},
) {
  const name = `HSK1 Giao tiếp IT-${code}`;
  const cur = (await api<{ id: string }>(gv, 'POST', '/api/curricula', { name, hsk: 1 })).id;
  const les = (
    await api<{ id: string }>(gv, 'POST', `/api/curricula/${cur}/lessons`, { name: LESSON })
  ).id;
  const step = await addPublished(
    gv,
    les,
    'lesson',
    'Chào hỏi',
    stepContent('你好 nǐ hǎo — Xin chào'),
  );
  const step2 = opts.step2
    ? await addPublished(gv, les, 'lesson', 'Cảm ơn', stepContent('谢谢 xièxie — Cảm ơn'))
    : null;
  const set = opts.noSet ? '' : await addPublished(gv, les, 'exercise', SET_TITLE, set2q());
  const setB = opts.set2 ? await addPublished(gv, les, 'exercise', 'Bộ 2 · Cảm ơn', set1q()) : null;
  const l = await api(gv, 'GET', `/api/lessons/${les}`);
  await api(gv, 'POST', `/api/lessons/${les}/publish`, { expectedVersion: l.version, itemIds: [] });
  const content = opts.noSet
    ? null
    : (await api(gv, 'GET', `/api/lessons/${les}`)).items.find((i: any) => i.id === set).content;
  return { cur, name, les, step, step2, set, setB, content };
}

/* ---------- 003 classes ---------- */

export async function newClass(
  gv: Page,
  cur: string,
  studentIds: string[],
  name: string,
  startDate = '2026-10-26',
) {
  const c = await api<{ id: string }>(gv, 'POST', '/api/classes', {
    name,
    startDate,
    curriculumId: cur,
    studentIds,
    createKey: `it-${uid()}`,
  });
  createdClasses.push(c.id);
  return { id: c.id, name };
}
export const setDeadline = (gv: Page, cls: string, setId: string, date: string | null) =>
  api(gv, 'PUT', `/api/classes/${cls}/deadlines`, { target: { setId }, date });

/* ---------- 005 learn API (preconditions only) ---------- */

const learn = (cls: string, set: string) => `/api/learn/classes/${cls}/sets/${set}`;
/** Answers by option text for the 2-question set. */
export function answersOf(content: any, picks: (string | null)[]) {
  const out: Record<string, any> = {};
  content.questions.forEach((q: any, k: number) => {
    const t = picks[k];
    if (t) out[q.id] = { optionIds: [q.options.find((o: any) => o.text === t).id] };
  });
  return out;
}
export async function startAndSave(
  hv: Page,
  cls: string,
  set: string,
  content: any,
  picks: (string | null)[],
) {
  const s = await call(hv, 'POST', `${learn(cls, set)}/start`);
  expect(s.status, JSON.stringify(s.body)).toBeLessThan(300);
  const r = await call(hv, 'PUT', `${learn(cls, set)}/attempt`, {
    answers: answersOf(content, picks),
    lastIndex: 0,
  });
  expect(r.status, JSON.stringify(r.body)).toBeLessThan(300);
}
export async function submitSet(
  hv: Page,
  cls: string,
  set: string,
  content: any,
  picks: (string | null)[],
) {
  await startAndSave(hv, cls, set, content, picks);
  const r = await call(hv, 'POST', `${learn(cls, set)}/submit`, {
    submitKey: `k${uid()}xxxxxxxx`,
    answers: answersOf(content, picks),
  });
  expect(r.status, JSON.stringify(r.body)).toBeLessThan(300);
  return r.body;
}
export const learnView = (hv: Page, cls: string, set: string) => call(hv, 'GET', learn(cls, set));

/* ---------- 006 exams ---------- */

export const examContent = () => ({
  instructions: '',
  stepId: null,
  questions: [
    mcq('你好?', [{ text: 'Xin chào', correct: true }, { text: 'Tạm biệt' }], '你好 = xin chào'),
    mcq('谢谢?', [{ text: 'Cảm ơn', correct: true }, { text: 'Xin lỗi' }]),
  ],
});
/** Created (T22 API) and scheduled ("Lên lịch"). */
export async function scheduledExam(
  gv: Page,
  o: { name: string; classIds: string[]; opensAt: string; dur: number; closesAt: string },
) {
  const content = examContent();
  const body = {
    name: o.name,
    content,
    classIds: o.classIds,
    opensAt: vn(o.opensAt).toISOString(),
    durationMin: o.dur,
    closesAt: vn(o.closesAt).toISOString(),
  };
  const d = await api(gv, 'POST', '/api/exams', {
    ...body,
    opensAt: null,
    durationMin: null,
    closesAt: null,
  });
  const ex = await api(gv, 'POST', `/api/exams/${d.id}/schedule`, {
    expectedVersion: d.version,
    ...body,
  });
  return ex;
}

/* ---------- screens ---------- */

export const T04 = (cls: string, tab?: string) => `/gv/lop-hoc/${cls}${tab ? `?tab=${tab}` : ''}`;
export const T11 = '/gv/hoc-vien';
export const T16 = (ex: string, cls: string) => `/gv/bai-thi/${ex}/ket-qua?lop=${cls}`;
export const T22 = (ex: string) => `/gv/bai-thi/${ex}`;
export const S01 = '/hv';
export const S02 = (cls: string) => `/hv/lop/${cls}`;
export const S03 = (cls: string, step: string) => `/hv/lop/${cls}/buoc/${step}`;
export const S11 = (cls: string, les: string, tab?: 'bai-tap' | 'bai-hoc') =>
  `/hv/lop/${cls}/bai/${les}${tab ? `?tab=${tab}` : ''}`;
export const S05 = (cls: string, set: string) => `/hv/lop/${cls}/bai-tap/${set}`;
export const S06 = (cls: string, set: string) => `/hv/lop/${cls}/bai-tap/${set}/ket-qua`;
export const S07 = '/hv/bai-thi';
export const S08 = (ex: string) => `/hv/bai-thi/${ex}`;

export const s05 = (p: Page) => p.locator('[data-screen="S05"]');
/** S11: the row of a set (a link, or the disabled group when "Chưa mở"). */
export const setRow = (p: Page, title = SET_TITLE) =>
  p
    .locator('a.hv-row, [role="group"].hv-row')
    .filter({ has: p.locator('.hv-row__title', { hasText: new RegExp(`^${title}$`) }) });
/** S11 → tab "Bài tập". */
export async function openExerciseTab(p: Page, cls: string, les: string) {
  await p.goto(S11(cls, les));
  await p.getByRole('tab', { name: /Bài tập/ }).click();
}
/** S05 on screen: choose an option by its text (radio "A Xin chào"). */
export const choose = (p: Page, text: string) =>
  p.getByRole('radio', { name: new RegExp(`^[A-D]\\s*${text}$`) }).click();
export const saveStatus = (p: Page) =>
  s05(p)
    .getByRole('status')
    .filter({ hasText: /Đang lưu…|Đã lưu|Mất kết nối/ });
export async function goToQuestion(p: Page, n: number) {
  await p
    .getByRole('navigation', { name: 'Bảng câu hỏi' })
    .getByRole('button', { name: new RegExp(`^Câu ${n} · `) })
    .click();
}
/** S05 → "Nộp bài" → dialog "Nộp bài". */
export async function submitOnScreen(p: Page) {
  await p.getByRole('button', { name: 'Nộp bài', exact: true }).click();
  const dlg = p.getByRole('alertdialog');
  await expect(dlg).toBeVisible();
  return dlg;
}

/** T04 tab Nội dung: the deadline button of a set. */
export const deadlineButton = (gv: Page, title = SET_TITLE) =>
  gv.getByRole('button', { name: new RegExp(`^Hạn nộp ${title}: `) });
export const deadlinePopover = (gv: Page, title = SET_TITLE) =>
  gv.getByRole('dialog', { name: `Hạn nộp ${title}` });

/** Navigates the UI-kit calendar inside `scope` to the month of `day` and clicks that day. */
export async function pickDay(scope: Locator, day: string): Promise<void> {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  for (let i = 0; i < 30; i++) {
    const caption = (await scope.getByText(/^Tháng \d+ năm \d+$/).textContent()) ?? '';
    const [, cm, cy] = /Tháng (\d+) năm (\d+)/.exec(caption)!.map(Number) as [
      number,
      number,
      number,
    ];
    const diff = (y - cy) * 12 + (m - cm);
    if (diff === 0) break;
    await scope.getByRole('button', { name: diff > 0 ? 'Tháng sau' : 'Tháng trước' }).click();
  }
  await scope.getByRole('button', { name: `${d} tháng ${m} năm ${y}`, exact: true }).click();
}

/** T04 → tab Nội dung → "Bài nộp" of the set → the drawer. */
export async function submissionsDrawer(gv: Page, cls: string, title = SET_TITLE) {
  await gv.goto(T04(cls, 'noi-dung'));
  await gv.getByRole('button', { name: `Bài nộp: ${title}` }).click();
  const drawer = gv.getByRole('dialog', { name: 'Bài nộp' });
  await expect(drawer).toBeVisible();
  return drawer;
}

/** T11 row of a student. */
export const t11Row = (gv: Page, name: string) =>
  gv.locator('[data-screen="T11"] tbody tr').filter({ hasText: name });

/** Visible toast text. */
export const toast = (p: Page, text: string | RegExp) => p.getByText(text).first();
