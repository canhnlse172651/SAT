/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API JSON */
// Shared steps of the 001 QA scripts (test-cases.md "Dữ liệu và tài khoản dùng chung"): sessions (dev endpoint or A01 like a
// user), fresh GV workspaces (A02 / POST /api/auth/register), students through the API, the dev outbox, the dev clock, rate-limit
// reset, .xlsx files and evidence screenshots. Not a test file. Every helper creates its own data with unique e-mails, so the
// scripts run in any order.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { type Browser, type BrowserContext, type Page, expect } from '@playwright/test';
import { strToU8, zipSync } from 'fflate';

export const ORIGIN = `http://127.0.0.1:${process.env['SAT_QA_PORT'] ?? 4173}`;
export const GV_VIEW = { width: 1280, height: 800 };
export const HV_VIEW = { width: 390, height: 844 };
export const MIN = 60_000;
export const HOUR = 60 * MIN;
export const DAY = 24 * HOUR;

export const SEED_GV = { email: 'lan@sat.dev', password: 'LanHSK2026', name: 'Cô Lan' };
export const SEED_HV_PASSWORD = 'HocVien2026';

let seq = 0;
export const uid = () => `${Date.now().toString(36)}${(seq++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;
/** A fresh e-mail `<prefix>-<uid>@sat.dev`. */
export const freshEmail = (prefix = 'qa001') => `${prefix}-${uid()}@sat.dev`.toLowerCase();

/** Screenshot into `<run>/screenshots/<tc>-<n>.png` (QA run folder via SAT_QA_EVIDENCE_DIR, else the replay folder). */
export async function evidence(page: Page, tc: string, n = 1): Promise<void> {
  const dir = process.env['SAT_QA_EVIDENCE_DIR'] ?? process.env['SAT_MODULE_RUN_DIR'];
  if (!dir) return;
  mkdirSync(join(dir, 'screenshots'), { recursive: true });
  await page.screenshot({ path: join(dir, 'screenshots', `${tc}-${n}.png`), fullPage: true });
}

/* ---------- raw API ---------- */

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/** Raw call with the page's cookies: `{ status, body }` whatever the status. */
export async function call(page: Page, method: Method, path: string, data?: unknown): Promise<{ status: number; body: any }> {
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

/** Call that must succeed (or answer `expectStatus`). */
export async function api<T = any>(page: Page, method: Method, path: string, data?: unknown, expectStatus?: number): Promise<T> {
  const r = await call(page, method, path, data);
  const show = typeof r.body === 'string' ? r.body : JSON.stringify(r.body);
  if (expectStatus !== undefined) expect(r.status, `${method} ${path}: ${show}`).toBe(expectStatus);
  else expect(r.status < 300, `${method} ${path}: ${r.status} ${show}`).toBeTruthy();
  return r.body as T;
}

/* ---------- dev helpers ---------- */

export const clearThrottles = (page: Page) => call(page, 'DELETE', '/api/dev/throttles');
export const advanceClock = (page: Page, ms: number) => api(page, 'POST', '/api/dev/clock', { advanceMs: ms });
export const resetClock = (page: Page) => call(page, 'DELETE', '/api/dev/clock');

export interface Mail {
  id: string;
  to: string;
  subject: string;
  text: string;
  html: string;
  tag: string;
  fromName?: string;
}
/** Mails sent to `to` (newest first), optionally of one tag (`activation`, `new_password`, `gv_password_reset`). */
export async function outbox(page: Page, to: string, tag?: string): Promise<Mail[]> {
  const q = new URLSearchParams({ to, ...(tag ? { tag } : {}) });
  return (await api<{ emails: Mail[] }>(page, 'GET', `/api/dev/outbox?${q}`)).emails;
}
/** Waits until at least `count` mails of `tag` reached `to`; returns them newest first. */
export async function waitMails(page: Page, to: string, tag: string, count = 1, timeout = 20_000): Promise<Mail[]> {
  let mails: Mail[] = [];
  await expect
    .poll(
      async () => {
        mails = await outbox(page, to, tag);
        return mails.length;
      },
      { timeout, message: `${count} mail(s) ${tag} → ${to}` },
    )
    .toBeGreaterThanOrEqual(count);
  return mails;
}
/** The password of a mail: line "Mật khẩu: …" or "Mật khẩu mới: …". */
export function passwordOf(mail: Mail): string {
  const m = /^Mật khẩu(?: mới)?: (.+)$/m.exec(mail.text);
  if (!m?.[1]) throw new Error(`no password in mail ${mail.subject}`);
  return m[1].trim();
}
/** The reset link of a GV reset mail, as a path (`/quen-mat-khau?token=…`). */
export function resetPathOf(mail: Mail): string {
  const m = /(\/quen-mat-khau\?token=[A-Za-z0-9_-]+)/.exec(mail.text);
  if (!m?.[1]) throw new Error('no reset link in mail');
  return m[1];
}

/* ---------- browser contexts & sessions ---------- */

export async function newPage(browser: Browser, viewport = GV_VIEW): Promise<{ ctx: BrowserContext; page: Page }> {
  const ctx = await browser.newContext({ viewport, baseURL: ORIGIN });
  const page = await ctx.newPage();
  return { ctx, page };
}

/** Dev session (precondition, not a user step): seed GV ("Cô Lan") or an HV by id. */
export async function devSession(page: Page, data: { role: 'GV' | 'HV'; userId?: string; workspaceId?: string }) {
  const res = await page.request.post('/api/dev/session', { data, headers: { Origin: ORIGIN } });
  expect(res.status(), await res.text()).toBe(201);
  return res.json();
}

/** A page of the seed GV ("Cô Lan", 1280 × 800) signed in through the dev endpoint. */
export async function seedGvPage(browser: Browser) {
  const { ctx, page } = await newPage(browser, GV_VIEW);
  await devSession(page, { role: 'GV' });
  return { ctx, page };
}

/** Signs in through A01 like a user (does not wait for the destination). */
export async function signIn(page: Page, email: string, password: string) {
  await page.goto('/dang-nhap');
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill(email);
  await page.getByRole('textbox', { name: 'Mật khẩu', exact: true }).fill(password);
  // wait for the answer, so a message of the previous attempt is never mistaken for this one's
  await Promise.all([
    page.waitForResponse((r) => r.url().endsWith('/api/auth/login') && r.request().method() === 'POST'),
    page.getByRole('button', { name: 'Đăng nhập', exact: true }).click(),
  ]);
}

/** Sign-in attempt through the API (no UI): status + body. */
export const loginApi = (page: Page, email: string, password: string) => call(page, 'POST', '/api/auth/login', { email, password });

export interface Gv {
  name: string;
  email: string;
  password: string;
}
/** A brand-new GV workspace (POST /api/auth/register — the A02 call); the page's context is signed in as it. */
export async function registerGv(page: Page, name = `Cô QA ${uid().slice(-4)}`, email = freshEmail('gv'), password = 'Matkhau123'): Promise<Gv> {
  await clearThrottles(page);
  await api(page, 'POST', '/api/auth/register', { displayName: name, email, password, passwordConfirm: password }, 201);
  return { name, email, password };
}
/** A page signed in as a brand-new GV (1280 × 800). */
export async function newGvPage(browser: Browser, name?: string) {
  const { ctx, page } = await newPage(browser, GV_VIEW);
  const gv = await registerGv(page, name);
  return { ctx, page, gv };
}

/* ---------- students ---------- */

export interface Hv {
  id: string;
  name: string;
  email: string;
  password?: string;
}
/** A student "Chưa kích hoạt" of the signed-in GV's workspace. */
export async function newStudent(gv: Page, opts: { name?: string; email?: string; phone?: string; note?: string } = {}): Promise<Hv> {
  const name = opts.name ?? `HV QA ${uid().slice(-6)}`;
  const email = opts.email ?? freshEmail('hv');
  const s = await api<{ id: string }>(gv, 'POST', '/api/students', {
    displayName: name,
    email,
    ...(opts.phone ? { phone: opts.phone } : {}),
    ...(opts.note ? { note: opts.note } : {}),
  });
  return { id: s.id, name, email };
}
export const getStudent = (gv: Page, id: string) => api<any>(gv, 'GET', `/api/students/${id}`);
export async function waitStatus(gv: Page, id: string, status: string, timeout = 20_000) {
  await expect.poll(async () => (await getStudent(gv, id)).status, { timeout }).toBe(status);
}
/** Activates through the API, waits for "Đã kích hoạt" and reads the password of the newest activation mail. */
export async function activate(gv: Page, hv: Hv): Promise<Hv> {
  await api(gv, 'POST', `/api/students/${hv.id}/activate`);
  await waitStatus(gv, hv.id, 'active');
  const [mail] = await waitMails(gv, hv.email, 'activation');
  return { ...hv, password: passwordOf(mail!) };
}
/** A new activated student with its password (from the outbox). */
export async function activeStudent(gv: Page, opts: { name?: string; email?: string } = {}): Promise<Hv> {
  return activate(gv, await newStudent(gv, opts));
}

/* ---------- T11 ---------- */

export const T11 = '/gv/hoc-vien';
/** The T11 table row of a student (by Họ tên). */
export const row = (page: Page, name: string) => page.getByRole('row').filter({ hasText: name });

/* ---------- .xlsx ---------- */

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
/** An .xlsx whose first sheet has `rows` (first row = header), inline strings; '' = empty cell. */
export function xlsx(rows: string[][], sheet = 'Học viên'): Buffer {
  const col = (i: number) => String.fromCharCode(65 + i);
  const data = rows
    .map(
      (r, ri) =>
        `<row r="${ri + 1}">${r
          .map((c, ci) => (c === '' ? '' : `<c r="${col(ci)}${ri + 1}" t="inlineStr"><is><t>${esc(c)}</t></is></c>`))
          .join('')}</row>`,
    )
    .join('');
  return Buffer.from(
    zipSync({
      '[Content_Types].xml': strToU8(
        '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
      ),
      '_rels/.rels': strToU8(
        '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
      ),
      'xl/workbook.xml': strToU8(
        `<?xml version="1.0"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${sheet}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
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
export const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
export const HEADER = ['Họ tên', 'Email', 'Số điện thoại', 'Ghi chú'];

/** Opens T11 → "Import Excel" (the T12 dialog on its Import tab). */
export async function openImport(page: Page) {
  await page.goto(T11);
  await page.getByRole('button', { name: 'Import Excel' }).first().click();
  await expect(page.getByRole('tab', { name: 'Import Excel' })).toHaveAttribute('aria-selected', 'true');
}
/** Chooses a file in the "Chọn tệp Excel" input of T12. */
export async function chooseFile(page: Page, name: string, buffer: Buffer, mimeType = XLSX_MIME) {
  await page.getByLabel('Chọn tệp Excel').setInputFiles({ name, mimeType, buffer });
}

/* ---------- A03 ---------- */

export const RESET_REQUESTED =
  'Nếu email này thuộc một tài khoản giáo viên, bạn sẽ nhận được liên kết đặt lại mật khẩu trong vài phút. Nếu bạn là học viên, vui lòng liên hệ giáo viên của bạn để được cấp lại mật khẩu.';
/** A03: types the e-mail and clicks "Gửi liên kết đặt lại" (opens /quen-mat-khau first). */
export async function requestReset(page: Page, email: string) {
  await page.goto('/quen-mat-khau');
  await expect(page.getByRole('heading', { name: 'Quên mật khẩu', level: 1 })).toBeVisible();
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill(email);
  await page.getByRole('button', { name: 'Gửi liên kết đặt lại' }).click();
}
/** Signs the page's session out (POST /api/auth/logout) — a precondition between steps. */
export const logoutApi = (page: Page) => call(page, 'POST', '/api/auth/logout');

/** T12 check through the API (the raw .xlsx body), then optionally confirm — data set-up for large workspaces. */
export async function importApi(gv: Page, buffer: Buffer, confirm = true): Promise<any> {
  const res = await gv.request.post('/api/students/imports', { data: buffer, headers: { Origin: ORIGIN, 'Content-Type': XLSX_MIME } });
  const report = await res.json();
  expect(res.status(), JSON.stringify(report)).toBe(201);
  if (!confirm) return report;
  return api(gv, 'POST', `/api/students/imports/${report.importId}/confirm`);
}
/** `n` data rows Họ tên / Email (unique e-mails) for an import file. */
export function studentRows(n: number, prefix = 'Nhập'): string[][] {
  const tag = uid();
  return Array.from({ length: n }, (_, k) => [`${prefix} ${k + 1}`, `imp-${tag}-${k}@sat.dev`, '', '']);
}
/** T11: types `q` into "Tìm học viên" and waits until the table shows exactly the `n` matching rows (selection is reset when the list reloads). */
export async function search(page: Page, q: string, n: number) {
  await page.getByRole('searchbox', { name: 'Tìm học viên' }).fill(q);
  const body = page.getByRole('table').getByRole('row').filter({ has: page.getByRole('cell') });
  await expect(body).toHaveCount(n);
  for (const r of await body.all()) await expect(r).toContainText(q);
}
/** The T11 bulk bar. */
export const bulkBar = (page: Page) => page.getByRole('region', { name: 'Thao tác hàng loạt' });

/* ---------- added by the second QA pass (TC-041 – TC-080) ---------- */

/** A new context (HV 390 × 844 by default) signed in through A01 like a user; waits until A01 is left. */
export async function signedInPage(browser: Browser, email: string, password: string, viewport = HV_VIEW) {
  const { ctx, page } = await newPage(browser, viewport);
  await clearThrottles(page);
  await signIn(page, email, password);
  await expect(page).not.toHaveURL(/\/dang-nhap/, { timeout: 15_000 });
  return { ctx, page };
}
/** The T11 data rows (table body). */
export const bodyRows = (page: Page) => page.getByRole('table', { name: 'Danh sách học viên' }).getByRole('row').filter({ has: page.getByRole('cell') });
/** Accessible names of the buttons in the "Thao tác" cell of a T11 row. */
export async function rowActions(page: Page, name: string): Promise<string[]> {
  const cells = row(page, name).getByRole('cell');
  const names: string[] = [];
  for (const b of await cells.last().getByRole('button').all()) names.push(((await b.getAttribute('aria-label')) ?? (await b.innerText())).trim());
  return names;
}
/** The T11 status filter radio whose name starts with `label`. */
export const filter = (page: Page, label: string) =>
  page.getByRole('radiogroup', { name: 'Lọc trạng thái' }).getByRole('radio', { name: new RegExp(`^${label}( \\d+)?$`) });
/** PATCH a student's e-mail (keeps the other fields). */
export async function setStudentEmail(gv: Page, id: string, email: string) {
  const s = await getStudent(gv, id);
  return api(gv, 'PATCH', `/api/students/${id}`, {
    displayName: s.displayName,
    email,
    ...(s.phone ? { phone: s.phone } : {}),
    ...(s.note ? { note: s.note } : {}),
  });
}
