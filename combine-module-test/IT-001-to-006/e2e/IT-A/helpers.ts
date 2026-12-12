/* eslint-disable @typescript-eslint/no-explicit-any -- IT scripts read untyped API JSON */
// Shared preconditions of the IT scripts (groups IT-A, IT-B, IT-C): real module APIs only (001 accounts, 002 curricula,
// 003 classes, 005 exercises, 006 exams) + the dev helpers the IT brief allows (session, clock, outbox, throttles).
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
import { strToU8, zipSync } from 'fflate';

export const PORT = Number(process.env.IT_PORT ?? 4180);
export const ORIGIN = `http://127.0.0.1:${PORT}`;
export const GROUP = process.env.IT_GROUP ?? 'all';
export const GV_VIEW = { width: 1280, height: 800 };
export const HV_VIEW = { width: 390, height: 844 };
export const MIN = 60_000;
export const HOUR = 3_600_000;
export const DAY = 24 * HOUR;

export const A05 = 'Không tìm thấy nội dung bạn yêu cầu.';
export const REFUSED = 'Bạn không thuộc lớp này hoặc lớp không còn tồn tại';
export const EMAIL_TAKEN = 'Email này đã được sử dụng.';

let seq = 0;
export const uid = () =>
  `${Date.now().toString(36)}${(seq++).toString(36)}${Math.random().toString(36).slice(2, 5)}`;

/* ---------- evidence ---------- */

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

/* ---------- raw API with a page's cookies ---------- */

export async function call(page: Page, method: string, path: string, data?: unknown) {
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

export async function api<T = any>(
  page: Page,
  method: string,
  path: string,
  data?: unknown,
): Promise<T> {
  const r = await call(page, method, path, data);
  if (r.status >= 300) throw new Error(`${method} ${path} → ${r.status} ${JSON.stringify(r.body)}`);
  return r.body as T;
}

/* ---------- browsers / sessions ---------- */

export async function newPage(
  browser: Browser,
  viewport = GV_VIEW,
): Promise<{ ctx: BrowserContext; page: Page }> {
  const ctx = await browser.newContext({ viewport, baseURL: ORIGIN });
  const page = await ctx.newPage();
  return { ctx, page };
}

async function devSession(page: Page, data: object) {
  const res = await page.request.post('/api/dev/session', { data, headers: { Origin: ORIGIN } });
  expect(res.status(), await res.text()).toBe(201);
  return res.json();
}

/** Cô Lan (seed GV), 1280 × 800. */
export async function lanPage(browser: Browser) {
  const p = await newPage(browser, GV_VIEW);
  await devSession(p.page, { role: 'GV' });
  return p;
}

/** An HV of Cô Lan's workspace (or another, by user id), 390 × 844. */
export async function hvPage(browser: Browser, userId: string, viewport = HV_VIEW) {
  const p = await newPage(browser, viewport);
  await devSession(p.page, { role: 'HV', userId });
  return p;
}

/** Signs `page` in through A01 (real login form). */
export async function loginUi(page: Page, email: string, password: string) {
  await page.request.delete('/api/dev/throttles', { headers: { Origin: ORIGIN } });
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Mật khẩu', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
}

/**
 * "Thầy Bình": a GV of his own workspace registered through the 001 API (A02). Each TC uses its own e-mail so the
 * group's TCs stay independent; it logs in when the account already exists.
 */
export async function binhPage(browser: Browser, email: string, password = 'BinhHSK2026') {
  const p = await newPage(browser, GV_VIEW);
  await p.page.request.delete('/api/dev/throttles', { headers: { Origin: ORIGIN } });
  const r = await p.page.request.post('/api/auth/register', {
    headers: { Origin: ORIGIN },
    data: { displayName: 'Thầy Bình', email, password, passwordConfirm: password },
  });
  if (r.status() !== 201) {
    const l = await p.page.request.post('/api/auth/login', {
      headers: { Origin: ORIGIN },
      data: { email, password },
    });
    expect(l.status(), await l.text()).toBeLessThan(300);
  }
  return p;
}

/* ---------- 001 students ---------- */

export async function studentByEmail(gv: Page, email: string): Promise<any> {
  const res = await api(gv, 'GET', `/students?q=${encodeURIComponent(email)}`);
  const s = res.items.find((x: any) => x.email === email.toLowerCase());
  if (!s) throw new Error(`no student ${email}`);
  return s;
}
export const hvId = async (gv: Page, n: 1 | 2 | 3) =>
  (await studentByEmail(gv, `hv${n}@sat.dev`)).id as string;

/** A new HV (Chưa kích hoạt); `activate` waits for "Đã kích hoạt". Re-uses the account when the e-mail exists. */
export async function student(
  gv: Page,
  displayName: string,
  email: string,
  opts: { activate?: boolean } = {},
) {
  let s: any;
  const r = await call(gv, 'POST', '/students', { displayName, email });
  if (r.status === 201 || r.status === 200) s = r.body;
  else s = await studentByEmail(gv, email);
  if (opts.activate && s.status !== 'active') {
    await api(gv, 'POST', `/students/${s.id}/activate`, {});
    await expect
      .poll(async () => (await api(gv, 'GET', `/students/${s.id}`)).status, { timeout: 20_000 })
      .toBe('active');
  }
  return s as { id: string; email: string; displayName: string };
}

/** Removes an HV from every class (preconditions that name the exact classes an HV belongs to). */
export async function onlyInClasses(gv: Page, browser: Browser, hv: string, keep: string[] = []) {
  const { ctx, page } = await hvPage(browser, hv);
  const mine = await api(page, 'GET', '/my-classes');
  for (const c of mine.items ?? mine)
    if (!keep.includes(c.id)) await call(gv, 'DELETE', `/classes/${c.id}/students/${hv}`);
  await ctx.close();
}

/* ---------- 002 curricula ---------- */

export const STEP = (text = '你好 nǐ hǎo — Xin chào') => ({
  goal: '',
  blocks: [{ id: `t${uid()}`, type: 'text', html: `<p>${text}</p>` }],
});
const pid = (p: string) => `${p}${uid()}`.slice(0, 40);
export const mcq = (prompt: string, opts: { text: string; correct?: boolean }[]) => ({
  id: pid('q'),
  type: 'mcq',
  prompt,
  image: null,
  explanation: '',
  multi: false,
  options: opts.map((o) => ({ id: pid('o'), text: o.text, image: null, correct: !!o.correct })),
  points: 1,
});
/** "1 câu trắc nghiệm '你好 nghĩa là gì?': 'Xin chào' đúng / 'Tạm biệt'". */
export const SET1 = () => ({
  instructions: '',
  stepId: null,
  questions: [
    mcq('你好 nghĩa là gì?', [{ text: 'Xin chào', correct: true }, { text: 'Tạm biệt' }]),
  ],
});

export interface LessonSpec {
  name: string;
  steps?: string[];
  sets?: string[];
  /** Bài stays Nháp. */
  draft?: boolean;
}
export interface Built {
  id: string;
  name: string;
  lessons: { id: string; name: string; steps: string[]; sets: string[] }[];
}

async function addItem(gv: Page, lessonId: string, section: 'lesson' | 'exercise', title: string) {
  const { itemId, lesson } = await api(gv, 'POST', `/lessons/${lessonId}/items`, { section });
  const item = lesson.items.find((i: any) => i.id === itemId);
  await api(gv, 'POST', `/lessons/${lessonId}/items/${itemId}/publish`, {
    expectedVersion: item.version,
    title,
    content: section === 'lesson' ? STEP() : SET1(),
  });
  return itemId as string;
}

/** A curriculum with Bài of published steps / sets (Bài published unless `draft`) through the 002 API. */
export async function curriculum(
  gv: Page,
  name: string,
  lessons: LessonSpec[] = [
    { name: 'Bài 1 · 你好', steps: ['Chào hỏi'], sets: ['Bộ 1 · Chào hỏi'] },
  ],
  hsk = 1,
): Promise<Built> {
  const c = await api(gv, 'POST', '/curricula', { name, hsk });
  const out: Built['lessons'] = [];
  for (const l of lessons) {
    const lesson = await api(gv, 'POST', `/curricula/${c.id}/lessons`, { name: l.name });
    const steps: string[] = [];
    const sets: string[] = [];
    for (const t of l.steps ?? []) steps.push(await addItem(gv, lesson.id, 'lesson', t));
    for (const t of l.sets ?? []) sets.push(await addItem(gv, lesson.id, 'exercise', t));
    if (!l.draft) {
      const fresh = await api(gv, 'GET', `/lessons/${lesson.id}`);
      await api(gv, 'POST', `/lessons/${lesson.id}/publish`, {
        expectedVersion: fresh.version,
        itemIds: [],
      });
    }
    out.push({ id: lesson.id, name: l.name, steps, sets });
  }
  return { id: c.id, name, lessons: out };
}

/* ---------- 003 classes ---------- */

export const vnDay = (ms = Date.now()) => new Date(ms + 7 * HOUR).toISOString().slice(0, 10);
export const addDays = (day: string, n: number) =>
  vnDay(Date.parse(`${day}T00:00:00+07:00`) + n * DAY);
export const ddmmyyyy = (day: string) =>
  `${day.slice(8, 10)}/${day.slice(5, 7)}/${day.slice(0, 4)}`;

export async function klass(
  gv: Page,
  o: { name: string; curriculumId: string; studentIds?: string[]; startDate?: string },
) {
  return api(gv, 'POST', '/classes', {
    name: o.name,
    curriculumId: o.curriculumId,
    studentIds: o.studentIds ?? [],
    startDate: o.startDate ?? vnDay(),
    schedule: '',
    description: '',
    createKey: `it-${uid()}`,
  }) as Promise<{ id: string; name: string }>;
}
export const setDeadline = (gv: Page, classId: string, setId: string, date: string | null) =>
  api(gv, 'PUT', `/classes/${classId}/deadlines`, { target: { setId }, date });
export const hideSection = (
  gv: Page,
  classId: string,
  lessonId: string,
  section: 'lesson' | 'exercise',
  hidden = true,
) =>
  api(gv, 'PUT', `/classes/${classId}/visibility`, {
    hidden,
    scope: { kind: 'section', lessonId, section },
  });
export const addMembers = (gv: Page, cls: string, ids: string[]) =>
  api(gv, 'POST', `/classes/${cls}/students`, { studentIds: ids });

/** Finds a class id by its exact name (status all). */
export async function classId(gv: Page, name: string) {
  const r = await api(gv, 'GET', `/classes?status=all&q=${encodeURIComponent(name)}`);
  return r.items.find((c: any) => c.name === name)?.id as string | undefined;
}
/** Finds a curriculum id by exact name (archived included). */
export async function curriculumId(gv: Page, name: string) {
  for (const extra of ['', '&archived=true']) {
    const r = await api(gv, 'GET', `/curricula?q=${encodeURIComponent(name)}${extra}`);
    const c = (r.items ?? []).find((x: any) => x.name === name);
    if (c) return c.id as string;
  }
  return undefined;
}

/* ---------- 003 wizard T03 (UI) ---------- */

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

/** T03 step 1: name + start day (YYYY-MM-DD), then "Tiếp tục ›". */
export async function wizardStep1(page: Page, name: string, day: string) {
  await page.goto('/gv/lop-hoc/tao-moi');
  await page.getByLabel('Tên lớp').fill(name);
  await page.getByRole('button', { name: 'Chọn ngày' }).click();
  await pickDay(page.locator('body'), day);
  await page.getByRole('button', { name: 'Tiếp tục ›' }).click();
}

/* ---------- 005 HV through the screens ---------- */

/** S05: "Bắt đầu làm" → choose `answer` → "Nộp bài" → confirm "Nộp bài". */
export async function doSetOnScreen(hv: Page, answer = 'Xin chào') {
  await hv.getByRole('button', { name: 'Bắt đầu làm' }).click();
  await hv.getByRole('radio', { name: new RegExp(answer) }).check();
  await hv.getByRole('button', { name: 'Nộp bài', exact: true }).click();
  await hv.getByRole('alertdialog').getByRole('button', { name: 'Nộp bài' }).click();
}

/* ---------- 006 exams (real API) ---------- */

export async function serverNow(page: Page): Promise<Date> {
  const ex = await call(page, 'GET', '/exams');
  if (ex.status === 200 && ex.body.serverNow) return new Date(ex.body.serverNow);
  const hv = await call(page, 'GET', '/learn/exams');
  if (hv.status === 200 && hv.body.serverNow) return new Date(hv.body.serverNow);
  return new Date();
}
export const EXAM1 = () => ({
  instructions: '',
  stepId: null,
  questions: [
    mcq('你好 nghĩa là gì?', [{ text: 'Xin chào', correct: true }, { text: 'Tạm biệt' }]),
  ],
});
/** Created (Nháp) through the 006 API. */
export const draftExam = (gv: Page, name: string, classIds: string[]) =>
  api(gv, 'POST', '/exams', {
    name,
    content: EXAM1(),
    classIds,
    opensAt: null,
    durationMin: null,
    closesAt: null,
  });
/** Created and scheduled: open at server minute + `openIn` min, `dur` min, close `closeAfter` min after open. */
export async function scheduledExam(
  gv: Page,
  name: string,
  classIds: string[],
  o: { openIn?: number; dur?: number; closeAfter?: number } = {},
) {
  const now = await serverNow(gv);
  const opensAt = new Date(Math.floor(now.getTime() / MIN) * MIN + (o.openIn ?? 0) * MIN);
  const closesAt = new Date(opensAt.getTime() + (o.closeAfter ?? 120) * MIN);
  const content = EXAM1();
  const d = await draftExam(gv, name, classIds);
  return api(gv, 'POST', `/exams/${d.id}/schedule`, {
    expectedVersion: d.version,
    name,
    content,
    classIds,
    opensAt: opensAt.toISOString(),
    durationMin: o.dur ?? 30,
    closesAt: closesAt.toISOString(),
  });
}

/* ---------- dev clock / mail ---------- */

export const advanceClock = (page: Page, ms: number) =>
  api(page, 'POST', '/dev/clock', { advanceMs: ms });
export const resetClock = (page: Page) => call(page, 'DELETE', '/dev/clock');
export const outbox = async (page: Page, to: string, tag: string): Promise<any[]> =>
  (await api(page, 'GET', `/dev/outbox?to=${encodeURIComponent(to)}&tag=${tag}`)).emails ?? [];

/* ---------- xlsx (student import) ---------- */

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** The "Tải tệp mẫu" layout (Họ tên, Email, Số điện thoại, Ghi chú) filled with `rows` [name, email]. */
export function studentsXlsx(rows: [string, string][]): Buffer {
  const all = [['Họ tên', 'Email', 'Số điện thoại', 'Ghi chú'], ...rows];
  const col = (i: number) => String.fromCharCode(65 + i);
  const data = all
    .map(
      (r, ri) =>
        `<row r="${ri + 1}">${r
          .map((c, ci) =>
            c === ''
              ? ''
              : `<c r="${col(ci)}${ri + 1}" t="inlineStr"><is><t>${esc(c)}</t></is></c>`,
          )
          .join('')}</row>`,
    )
    .join('');
  return Buffer.from(
    zipSync({
      '[Content_Types].xml': strToU8(
        '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>',
      ),
      'xl/workbook.xml': strToU8(
        '<?xml version="1.0"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Học viên" sheetId="1" r:id="rId1"/></sheets></workbook>',
      ),
      'xl/_rels/workbook.xml.rels': strToU8(
        '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
      ),
      'xl/worksheets/sheet1.xml': strToU8(
        `<?xml version="1.0"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${data}</sheetData></worksheet>`,
      ),
    }),
  );
}

export const seeText = (page: Page | Locator, text: string | RegExp) =>
  expect(
    page.getByText(text, typeof text === 'string' ? { exact: true } : {}).first(),
  ).toBeVisible();

/** A05 is on screen (heading + back link) and none of `hidden` appears; returns the visible page text. */
export async function expectA05(
  page: Page,
  hidden: string[] = [],
  back = 'Về Dashboard',
  soft = true,
) {
  const e = soft ? expect.soft : expect;
  await e(page.getByRole('heading', { name: A05 })).toBeVisible({ timeout: 10_000 });
  await e(page.getByRole('link', { name: back })).toBeVisible();
  const text = await page.locator('body').innerText();
  for (const h of hidden) e(text, `"${h}" must not be shown`).not.toContain(h);
  return text;
}

/** The curriculum `name` of the GV's workspace with its Bài / items ids; built when missing. */
export async function ensureCurriculum(
  gv: Page,
  name: string,
  lessons?: LessonSpec[],
  hsk = 1,
): Promise<Built> {
  const id = await curriculumId(gv, name);
  if (!id) return curriculum(gv, name, lessons, hsk);
  const c = await api(gv, 'GET', `/curricula/${id}`);
  const out: Built['lessons'] = [];
  for (const l of c.lessons) {
    const full = await api(gv, 'GET', `/lessons/${l.id}`);
    out.push({
      id: l.id,
      name: l.name,
      steps: full.items.filter((i: any) => i.section === 'lesson').map((i: any) => i.id),
      sets: full.items.filter((i: any) => i.section === 'exercise').map((i: any) => i.id),
    });
  }
  return { id, name, lessons: out };
}

/** The class `name` (created when missing). */
export async function ensureClass(
  gv: Page,
  o: { name: string; curriculumId: string; studentIds?: string[]; startDate?: string },
) {
  const id = await classId(gv, o.name);
  if (id) return { id, name: o.name };
  return klass(gv, o);
}

/* ---------- 005 HV work through the real API (preconditions "đã nộp qua S05") ---------- */

export async function submitSetApi(hv: Page, cls: string, setId: string, right = true) {
  const base = `/learn/classes/${cls}/sets/${setId}`;
  const v = await call(hv, 'GET', base);
  const s = await call(hv, 'POST', `${base}/start`);
  if (s.status >= 300 && s.status !== 409)
    throw new Error(`start → ${s.status} ${JSON.stringify(s.body)}`);
  const view = (await call(hv, 'GET', base)).body;
  const qs = view?.attempt?.questions ?? view?.questions ?? v.body?.questions ?? [];
  const answers: Record<string, unknown> = {};
  for (const q of qs) {
    const opt = (q.options ?? []).find((o: any) =>
      right ? /Xin chào/.test(o.text) : /Tạm biệt/.test(o.text),
    );
    if (opt) answers[q.id] = { optionIds: [opt.id] };
  }
  const r = await call(hv, 'POST', `${base}/submit`, { submitKey: `k${uid()}xxxxxxxx`, answers });
  if (r.status >= 300) throw new Error(`submit → ${r.status} ${JSON.stringify(r.body)}`);
  return r.body;
}

/**
 * IT-A shared data of Cô Lan: "HSK1 Giao tiếp IT-A" (Bài 1 · 你好: step "Chào hỏi", set "Bộ 1 · Chào hỏi"),
 * "Lớp HSK1-A Sáng" (start 20/10/2026, hv1), deadline 31/10/2026, hv1 submitted through the 005 API,
 * exam "Kiểm tra giữa kỳ HSK1 IT-A" assigned to the class, Đã lên lịch.
 */
export async function setupA(lan: Page, browser: Browser) {
  const g = await ensureCurriculum(lan, 'HSK1 Giao tiếp IT-A');
  const H = await hvId(lan, 1);
  const L = (
    await ensureClass(lan, {
      name: 'Lớp HSK1-A Sáng',
      curriculumId: g.id,
      studentIds: [H],
      startDate: '2026-10-20',
    })
  ).id;
  const S = g.lessons[0]!.sets[0]!;
  await setDeadline(lan, L, S, '2026-10-31');
  const { page: hv1, ctx } = await hvPage(browser, H);
  await submitSetApi(hv1, L, S).catch(() => undefined);
  await ctx.close();
  const exams = await api(lan, 'GET', '/exams');
  let E = (exams.items ?? []).find((e: any) => e.name === 'Kiểm tra giữa kỳ HSK1 IT-A')?.id as
    string | undefined;
  if (!E)
    E = (await scheduledExam(lan, 'Kiểm tra giữa kỳ HSK1 IT-A', [L], { openIn: 24 * 60 }))
      .id as string;
  return { g, G: g.id, B: g.lessons[0]!.id, S, L, H, E };
}

/** T03 through to step 4 (students ticked by name, curriculum searched + chosen); does not click "Tạo lớp". */
export async function wizardToStep4(
  page: Page,
  name: string,
  day: string,
  students: string[],
  curriculumName: string,
) {
  await wizardStep1(page, name, day);
  for (const s of students) {
    await page.getByLabel('Tìm học viên').fill(s);
    await page
      .getByRole('group', { name: 'Học viên trong workspace' })
      .getByRole('checkbox', { name: s })
      .check();
  }
  await page.getByRole('button', { name: 'Tiếp tục ›' }).click();
  await page.getByLabel('Tìm giáo trình').fill(curriculumName);
  await page
    .getByRole('radio', { name: new RegExp(curriculumName.replace(/[()]/g, '\$&')) })
    .first()
    .click();
  await page.getByRole('button', { name: 'Tiếp tục ›' }).click();
}

/** T06 → "Thao tác giáo trình" → `item`. */
export async function curriculumAction(page: Page, item: string) {
  await page.getByRole('button', { name: 'Thao tác giáo trình' }).click();
  await page.getByRole('menuitem', { name: item }).click();
}

/** Signs the page in again with a dev session (after moving the clock past the session's idle limit). */
export async function relogin(page: Page, role: 'GV' | 'HV' = 'GV', userId?: string) {
  await devSession(page, { role, ...(userId ? { userId } : {}) });
}
