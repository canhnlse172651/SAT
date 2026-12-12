/* eslint-disable @typescript-eslint/no-explicit-any -- IT scripts read untyped API JSON */
// Shared steps of the IT-D / IT-F scripts: preconditions through the REAL module APIs (002 curricula/lessons/items,
// 003 classes/deadlines/visibility, 004 marks, 005 learn sets), sign-ins, the dev clock and evidence screenshots.
// Not a test file.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import {
  type Browser,
  type BrowserContext,
  type Locator,
  type Page,
  expect,
} from '@playwright/test';

export const PORT = process.env.IT_PORT ?? '4180';
export const ORIGIN = `http://127.0.0.1:${PORT}`;
export const GV_VIEW = { width: 1280, height: 800 };
export const HV_VIEW = { width: 390, height: 844 };
const GROUP = process.env.IT_GROUP ?? 'IT-D';

let seq = 0;
export const uid = () =>
  `${Date.now().toString(36)}${(seq++).toString(36)}${Math.random().toString(36).slice(2, 5)}`;

/** Evidence screenshot: test-results/<GROUP>/shots/<TC>-<n>.png */
export async function shot(page: Page, tc: string, n: number | string): Promise<void> {
  const dir = join(
    process.cwd(),
    'combine-module-test',
    'IT-001-to-006',
    'test-results',
    GROUP,
    'shots',
  );
  mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: join(dir, `${tc}-${n}.png`), fullPage: true });
}

/* ---------- raw API ---------- */

export async function call(
  page: Page,
  method: string,
  path: string,
  data?: unknown,
): Promise<{ status: number; body: any }> {
  const res = await page.request.fetch(path.startsWith('/api') ? path : `/api${path}`, {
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
export async function ok<T = any>(
  page: Page,
  method: string,
  path: string,
  data?: unknown,
): Promise<T> {
  const r = await call(page, method, path, data);
  if (r.status >= 300) throw new Error(`${method} ${path} → ${r.status} ${JSON.stringify(r.body)}`);
  return r.body as T;
}

/* ---------- sign-ins ---------- */

export interface Actor {
  ctx: BrowserContext;
  page: Page;
  userId: string;
}

async function newPage(browser: Browser, viewport: { width: number; height: number }) {
  const ctx = await browser.newContext({ viewport, baseURL: ORIGIN });
  const page = await ctx.newPage();
  return { ctx, page };
}

/** GV Cô Lan (seed) at 1280 × 800. */
export async function gvLan(browser: Browser): Promise<Actor> {
  const { ctx, page } = await newPage(browser, GV_VIEW);
  const who = await ok(page, 'POST', '/dev/session', { role: 'GV' });
  return { ctx, page, userId: who.user.id };
}

/** An HV of the seed workspace by e-mail (hv1@sat.dev …) at 390 × 844. */
export async function hvByEmail(browser: Browser, gv: Page, email: string): Promise<Actor> {
  const id = await studentId(gv, email);
  return hvById(browser, id);
}
export async function hvById(browser: Browser, userId: string): Promise<Actor> {
  const { ctx, page } = await newPage(browser, HV_VIEW);
  await ok(page, 'POST', '/dev/session', { role: 'HV', userId });
  return { ctx, page, userId };
}
export async function studentId(gv: Page, email: string): Promise<string> {
  const res = await ok(gv, 'GET', `/students?q=${encodeURIComponent(email)}`);
  const s = res.items.find((x: any) => x.email === email);
  if (!s) throw new Error(`no student ${email}`);
  return s.id;
}

/* ---------- content (002 / 004 / 005 formats) ---------- */

let pidSeq = 0;
const pid = (p: string) =>
  `${p}${(pidSeq++).toString(36)}${Math.random().toString(36).slice(2, 7)}`;

export const textBlock = (text: string, id = 't1') => ({
  id,
  type: 'text',
  html: `<p>${text}</p>`,
});
export const GREETING_TEXT = '你好 nǐ hǎo – xin chào';
export const CARDS: [string, string, string][] = [
  ['你好', 'nǐ hǎo', 'xin chào'],
  ['谢谢', 'xièxie', 'cảm ơn'],
  ['再见', 'zàijiàn', 'tạm biệt'],
  ['老师', 'lǎoshī', 'giáo viên'],
  ['学生', 'xuésheng', 'học sinh'],
];
export const deckBlock = (name = 'Thẻ chào hỏi', id = 'k1') => ({
  id,
  type: 'deck',
  name,
  cards: CARDS.map(([front, pinyin, meaning], i) => ({
    id: `c${i + 1}`,
    front,
    pinyin,
    meaning,
    example: '',
  })),
});

type Opt = { text: string; correct?: boolean };
export const mcq = (prompt: string, opts: Opt[], points = 5) => ({
  id: pid('q'),
  type: 'mcq',
  prompt,
  image: null,
  explanation: '',
  multi: false,
  options: opts.map((o) => ({ id: pid('o'), text: o.text, image: null, correct: !!o.correct })),
  points,
});
/** Bộ 1 · Chào hỏi: 2 Trắc nghiệm, 5 điểm/câu. */
export const greetingSet = (stepId: string | null = null) => ({
  instructions: '',
  stepId,
  questions: [
    mcq('你好 nghĩa là gì?', [{ text: 'Xin chào', correct: true }, { text: 'Tạm biệt' }]),
    mcq('Chọn chữ Hán của “cảm ơn”', [{ text: '谢谢', correct: true }, { text: '再见' }]),
  ],
});
/** Bộ 2 · Số đếm: 2 Trắc nghiệm, 5 điểm/câu. */
export const countingSet = (stepId: string | null = null) => ({
  instructions: '',
  stepId,
  questions: [
    mcq('Chọn chữ Hán của số 1', [{ text: '一', correct: true }, { text: '二' }]),
    mcq('Chọn chữ Hán của số 2', [{ text: '二', correct: true }, { text: '一' }]),
  ],
});

/* ---------- 002: curriculum, Bài, items ---------- */

export async function newCurriculum(gv: Page, name: string) {
  return ok<{ id: string }>(gv, 'POST', '/curricula', { name, hsk: 1 });
}
export async function newLesson(gv: Page, curriculumId: string, name = 'Bài 1 · 你好') {
  return ok<{ id: string }>(gv, 'POST', `/curricula/${curriculumId}/lessons`, { name });
}
export const getLesson = (gv: Page, lessonId: string) => ok(gv, 'GET', `/lessons/${lessonId}`);
async function itemVersion(gv: Page, lessonId: string, itemId: string): Promise<number> {
  const l = await getLesson(gv, lessonId);
  return l.items.find((i: any) => i.id === itemId).version;
}
export async function addItem(
  gv: Page,
  lessonId: string,
  section: 'lesson' | 'exercise',
  afterItemId?: string,
) {
  const r = await ok(gv, 'POST', `/lessons/${lessonId}/items`, {
    section,
    ...(afterItemId ? { afterItemId } : {}),
  });
  return r.itemId as string;
}
export async function saveItem(
  gv: Page,
  lessonId: string,
  itemId: string,
  title: string,
  content: unknown,
) {
  return ok(gv, 'PUT', `/lessons/${lessonId}/items/${itemId}`, {
    expectedVersion: await itemVersion(gv, lessonId, itemId),
    title,
    content,
  });
}
export async function publishItem(
  gv: Page,
  lessonId: string,
  itemId: string,
  title: string,
  content: unknown,
) {
  return ok(gv, 'POST', `/lessons/${lessonId}/items/${itemId}/publish`, {
    expectedVersion: await itemVersion(gv, lessonId, itemId),
    title,
    content,
  });
}
export async function publishLesson(gv: Page, lessonId: string, itemIds: string[] = []) {
  const l = await getLesson(gv, lessonId);
  return ok(gv, 'POST', `/lessons/${lessonId}/publish`, { expectedVersion: l.version, itemIds });
}
/** A step (004 content) — published unless `draft`. */
export async function step(
  gv: Page,
  lessonId: string,
  title: string,
  blocks: unknown[],
  draft = false,
) {
  const id = await addItem(gv, lessonId, 'lesson');
  const content = { goal: '', blocks };
  if (draft) await saveItem(gv, lessonId, id, title, content);
  else await publishItem(gv, lessonId, id, title, content);
  return id;
}
/** A set (005 content) — published unless `draft`. */
export async function exSet(
  gv: Page,
  lessonId: string,
  title: string,
  content: unknown,
  draft = false,
) {
  const id = await addItem(gv, lessonId, 'exercise');
  if (draft) await saveItem(gv, lessonId, id, title, content);
  else await publishItem(gv, lessonId, id, title, content);
  return id;
}

/* ---------- 003: classes ---------- */

export async function newClass(
  gv: Page,
  name: string,
  curriculumId: string,
  studentIds: string[],
  startDate = '2026-10-26',
) {
  return ok<{ id: string; name: string }>(gv, 'POST', '/classes', {
    name,
    startDate,
    curriculumId,
    studentIds,
    schedule: '',
    description: '',
    createKey: `it-${uid()}`,
  });
}
export const setDeadline = (gv: Page, classId: string, setId: string, date: string | null) =>
  ok(gv, 'PUT', `/classes/${classId}/deadlines`, { target: { setId }, date });
export const setVisibility = (
  gv: Page,
  classId: string,
  lessonId: string,
  section: 'lesson' | 'exercise',
  hidden: boolean,
) =>
  ok(gv, 'PUT', `/classes/${classId}/visibility`, {
    hidden,
    scope: { kind: 'section', lessonId, section },
  });

/* ---------- HV work through the real 004 / 005 APIs ---------- */

export const markCard = (
  hv: Page,
  classId: string,
  stepId: string,
  deckId: string,
  cardId: string,
  mark: 'known' | 'unknown',
) => ok(hv, 'PUT', '/learn/marks', { classId, stepId, deckId, cardId, mark });

const learn = (cls: string, set: string) => `/learn/classes/${cls}/sets/${set}`;
/** Starts and submits a set with the right (or given) option texts, through S05's API. */
export async function doSet(hv: Page, classId: string, setId: string, picks?: string[]) {
  const s = await call(hv, 'POST', `${learn(classId, setId)}/start`);
  if (s.status >= 300) throw new Error(`start → ${s.status} ${JSON.stringify(s.body)}`);
  const qs: any[] = s.body.attempt?.questions ?? s.body.questions ?? [];
  const answers = answersFor(qs, picks);
  return ok(hv, 'POST', `${learn(classId, setId)}/submit`, {
    submitKey: `k${uid()}xxxxxxxx`,
    answers,
  });
}
export async function startSet(hv: Page, classId: string, setId: string) {
  return ok(hv, 'POST', `${learn(classId, setId)}/start`);
}
export async function saveAnswers(hv: Page, classId: string, setId: string, answers: object) {
  return ok(hv, 'PUT', `${learn(classId, setId)}/attempt`, { answers });
}
/** Answers by question id from the HV view of the questions, choosing the option whose text is `picks[k]`. */
export function answersFor(qs: any[], picks?: string[]) {
  const a: Record<string, any> = {};
  qs.forEach((q, k) => {
    const want = picks?.[k];
    const opt = want ? q.options.find((o: any) => o.text === want) : null;
    if (opt) a[q.id] = { optionIds: [opt.id] };
  });
  return a;
}

/* ---------- dev clock ---------- */

export const resetClock = (page: Page) => call(page, 'DELETE', '/dev/clock');
export const advanceClock = (page: Page, ms: number) =>
  ok(page, 'POST', '/dev/clock', { advanceMs: ms });

/* ---------- screens ---------- */

export const T04 = (cls: string, tab?: string) => `/gv/lop-hoc/${cls}${tab ? `?tab=${tab}` : ''}`;
export const T06 = (cur: string) => `/gv/giao-trinh/${cur}`;
export const T07 = (cur: string, les: string) => `/gv/giao-trinh/${cur}/bai/${les}/bai-hoc`;
export const T18 = (cur: string, les: string) => `/gv/giao-trinh/${cur}/bai/${les}`;
export const T21 = (cur: string, les: string) => `/gv/giao-trinh/${cur}/bai/${les}/xem-truoc`;
export const S01 = '/hv';
export const S02 = (cls: string) => `/hv/lop/${cls}`;
export const S03 = (cls: string, stepId: string) => `/hv/lop/${cls}/buoc/${stepId}`;
export const S04 = (cls: string, stepId: string, deck = 'k1') =>
  `/hv/lop/${cls}/buoc/${stepId}/the-tu?khoi=${deck}`;
export const S05 = (cls: string, set: string) => `/hv/lop/${cls}/bai-tap/${set}`;
export const S06 = (cls: string, set: string) => `/hv/lop/${cls}/bai-tap/${set}/ket-qua`;
export const S11 = (cls: string, les: string, tab?: 'bai-hoc' | 'bai-tap') =>
  `/hv/lop/${cls}/bai/${les}${tab ? `?tab=${tab}` : ''}`;

/* ---------- UI bits ---------- */

export const A05 = 'Không tìm thấy nội dung bạn yêu cầu.';
export const NOT_MEMBER = 'Bạn không thuộc lớp này hoặc lớp không còn tồn tại';
export const see = (scope: Page | Locator, text: string | RegExp) =>
  expect(
    (scope as Page).getByText(text, typeof text === 'string' ? { exact: true } : {}).first(),
  ).toBeVisible();
/** Rows (lesson / step / set) of an HV list screen. */
export const hvRow = (page: Page, text: string) =>
  page.locator('.hv-list .hv-row').filter({ hasText: text });
/** The section toggle button of a Bài on T04 "Nội dung". */
export const sectionToggle = (
  page: Page,
  section: 'Bài học' | 'Bài tập',
  lesson = 'Bài 1 · 你好',
) =>
  page.getByRole('button', {
    name: new RegExp(
      `^(Ẩn|Hiện) với lớp: ${section} của ${lesson.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
    ),
  });
/** Toast (or any status line) with this exact text. */
export const toast = (page: Page, text: string) =>
  expect(page.getByText(text, { exact: true }).first()).toBeVisible();
/** Step region n on T07. */
export const stepRegion = (page: Page, n: number) =>
  page.getByRole('region', { name: `Bước học ${n}`, exact: true });
export const setRegion = (page: Page, n: number) =>
  page.getByRole('region', { name: `Bộ bài tập ${n}`, exact: true });
/** Score text "10/10" in any spacing the screen uses ("{điểm}/{điểm tối đa}"). */
export const score = (a: number, b: number) => new RegExp(`${a}\\s*/\\s*${b}`);
