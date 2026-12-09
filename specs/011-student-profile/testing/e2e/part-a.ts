/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API JSON */
// Shared steps of the 011 QA scripts TC-001 – TC-041 (S10 / S12, classmates, GV photos). Not a test file.
// Every script builds its own isolated data: a GV of a brand-new workspace (registered through A02's API, named "Cô Lan")
// with its own HVs ("Học viên Một", "Học viên Hai", "Học viên Ba"), curriculum, classes, deadlines and submissions, as
// test-cases.md "Dữ liệu và tài khoản dùng chung" describes — so parallel QA runs on one server never share state.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { type Browser, type BrowserContext, type Page, expect } from '@playwright/test';
import { mcq } from '../../../005-exercises/testing/e2e/helpers';
import { serverNow } from '../../../006-exams/testing/e2e/helpers';
import { ORIGIN, api, call, uid } from '../../../019-entertainment-village-map/testing/e2e/helpers';

export { api, call, evidence, uid, ORIGIN } from '../../../019-entertainment-village-map/testing/e2e/helpers';
export { serverNow };

export const GV_VIEW = { width: 1280, height: 800 };
export const HV_VIEW = { width: 390, height: 844 };
export const WIDE = { width: 1280, height: 800 };
export const HOUR = 3600_000;
export const DAY = 24 * HOUR;

export const S10 = '/hv/ho-so';
export const S12 = (id: string) => `/hv/hoc-vien/${id}`;
export const S09 = (cls: string) => `/hv/xep-hang?lop=${cls}`;
export const S02 = (cls: string) => `/hv/lop/${cls}`;
export const T11 = '/gv/hoc-vien';
export const NOT_FOUND = 'Không tìm thấy nội dung bạn yêu cầu.';
export const LOAD_ERROR = 'Không tải được hồ sơ. Vui lòng thử lại.';

/* ---------- contexts ---------- */

const opened: BrowserContext[] = [];
export async function closeAll() {
  for (const c of opened.splice(0)) await c.close().catch(() => undefined);
}
export async function newCtx(browser: Browser, viewport = HV_VIEW) {
  const ctx = await browser.newContext({ viewport, baseURL: ORIGIN });
  opened.push(ctx);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  return { ctx, page };
}
/** Console errors and failed /api requests seen by a page (reported in the run). */
export function watch(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`);
  });
  page.on('response', (r) => {
    if (r.url().includes('/api/') && r.status() >= 500) errors.push(`${r.status()} ${r.request().method()} ${r.url()}`);
  });
  return errors;
}

/** A GV ("Cô Lan") of a brand-new workspace, signed in on a 1280 × 800 page. */
export async function newGv(browser: Browser, viewport = GV_VIEW) {
  const { ctx, page } = await newCtx(browser, viewport);
  await call(page, 'DELETE', '/api/dev/throttles');
  const email = `gvqa011+${uid()}@sat.dev`;
  const s = await api<{ workspace: { id: string }; user: { id: string } }>(page, 'POST', '/api/auth/register', {
    displayName: 'Cô Lan',
    email,
    password: 'LanHSK2026x',
    passwordConfirm: 'LanHSK2026x',
  });
  return { ctx, page, workspaceId: s.workspace.id, userId: s.user.id, email };
}
/** Signs the GV page in again (its session lasts 8 h of server clock). */
export const gvRelogin = (gv: Page, userId: string) => api(gv, 'POST', '/api/dev/session', { role: 'GV', userId }, 201);

const ascii = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').replace(/[^A-Za-z0-9]/g, '').toLowerCase() || 'hv';

/** Creates (and by default activates) an HV of the GV's workspace. */
export async function student(
  gv: Page,
  displayName: string,
  o: { phone?: string; note?: string; activate?: boolean; email?: string } = {},
) {
  const email = o.email ?? `${ascii(displayName).slice(0, 12)}+${uid()}@sat.dev`;
  const body: any = { displayName, email };
  if (o.phone) body.phone = o.phone;
  if (o.note) body.note = o.note;
  const s = await api<{ id: string }>(gv, 'POST', '/api/students', body);
  if (o.activate !== false) {
    await api(gv, 'POST', `/api/students/${s.id}/activate`);
    await expect.poll(async () => (await api<any>(gv, 'GET', `/api/students/${s.id}`)).status, { timeout: 15_000 }).toBe('active');
  }
  return { id: s.id, email, name: displayName };
}
/** Hv1 / hv2 / hv3 of the test cases ("Học viên Một / Hai / Ba"). */
export async function trio(gv: Page) {
  const hv1 = await student(gv, 'Học viên Một');
  const hv2 = await student(gv, 'Học viên Hai');
  const hv3 = await student(gv, 'Học viên Ba');
  return { hv1, hv2, hv3 };
}
/** A page signed in as HV `userId` (dev sign-in = precondition). */
export async function hvPage(browser: Browser, userId: string, viewport = HV_VIEW) {
  const { ctx, page } = await newCtx(browser, viewport);
  await api(page, 'POST', '/api/dev/session', { role: 'HV', userId }, 201);
  return { ctx, page };
}
/** The activation password e-mailed to `to` (dev outbox). */
export async function mailedPassword(page: Page, to: string): Promise<string> {
  let text = '';
  await expect
    .poll(async () => {
      const r = await call(page, 'GET', `/api/dev/outbox?to=${encodeURIComponent(to)}`);
      const mails: any[] = r.body?.emails ?? [];
      text = mails.map((m) => `${m.text ?? ''}\n${m.html ?? ''}`).join('\n');
      return mails.length;
    }, { timeout: 15_000 })
    .toBeGreaterThan(0);
  const m = /Mật khẩu[^:]*:\s*(?:<[^>]+>\s*)*([^\s<]+)/i.exec(text);
  if (!m) throw new Error(`no password in the activation mail: ${text.slice(0, 400)}`);
  return m[1]!;
}

/* ---------- 002: curriculum ---------- */

const oneQ = () => ({ instructions: '', stepId: null, questions: [mcq('你好?', [{ text: 'Xin chào', correct: true }, { text: 'Tạm biệt' }])] });

async function itemVersion(gv: Page, lesson: string, item: string): Promise<number> {
  const l = await api<any>(gv, 'GET', `/api/lessons/${lesson}`);
  return l.items.find((i: any) => i.id === item).version;
}
export interface Cur {
  id: string;
  name: string;
  lessons: string[];
  /** sets[lesson index] = set ids of that lesson */
  sets: string[][];
}
/** A published curriculum: `perLesson[k]` exercise sets in Bài k+1 (1 MCQ each). */
export async function curriculum(gv: Page, perLesson: number[], o: { name?: string; hsk?: number } = {}): Promise<Cur> {
  const name = o.name ?? `QA 011 GT ${uid()}`;
  const id = (await api<{ id: string }>(gv, 'POST', '/api/curricula', { name, hsk: o.hsk ?? 1 })).id;
  const lessons: string[] = [];
  const sets: string[][] = [];
  for (let k = 0; k < perLesson.length; k++) {
    const lesson = (await api<{ id: string }>(gv, 'POST', `/api/curricula/${id}/lessons`, { name: `Bài ${k + 1}` })).id;
    lessons.push(lesson);
    const ids: string[] = [];
    for (let j = 0; j < perLesson[k]!; j++) {
      const item = (await api<{ itemId: string }>(gv, 'POST', `/api/lessons/${lesson}/items`, { section: 'exercise' })).itemId;
      await api(gv, 'POST', `/api/lessons/${lesson}/items/${item}/publish`, {
        expectedVersion: await itemVersion(gv, lesson, item),
        title: `Bộ ${k + 1}.${j + 1}`,
        content: oneQ(),
      });
      ids.push(item);
    }
    sets.push(ids);
    const les = await api<any>(gv, 'GET', `/api/lessons/${lesson}`);
    await api(gv, 'POST', `/api/lessons/${lesson}/publish`, { expectedVersion: les.version, itemIds: [] });
  }
  return { id, name, lessons, sets };
}

/* ---------- 003: classes ---------- */

/** VN day `offset` days from the server's today. */
export async function vnDay(page: Page, offset = 0) {
  const now = await serverNow(page);
  return new Date(now.getTime() + 7 * HOUR + offset * DAY).toISOString().slice(0, 10);
}
export async function newClass(gv: Page, cur: string, studentIds: string[], name: string, startOffset = -1) {
  const c = await api<{ id: string }>(gv, 'POST', '/api/classes', {
    name,
    startDate: await vnDay(gv, startOffset),
    curriculumId: cur,
    studentIds,
    createKey: crypto.randomUUID(),
  });
  return { id: c.id, name };
}
export const addToClass = (gv: Page, cls: string, ids: string[]) => api(gv, 'POST', `/api/classes/${cls}/students`, { studentIds: ids });
export const removeFromClass = (gv: Page, cls: string, id: string) => api(gv, 'DELETE', `/api/classes/${cls}/students/${id}`, undefined, 204);
export const endClass = (gv: Page, cls: string) => api(gv, 'POST', `/api/classes/${cls}/end`);
export const reopenClass = (gv: Page, cls: string) => api(gv, 'POST', `/api/classes/${cls}/reopen`);
export async function setStart(gv: Page, cls: string, offset: number) {
  const c = await api<any>(gv, 'GET', `/api/classes/${cls}`);
  return api(gv, 'PATCH', `/api/classes/${cls}`, { expectedVersion: c.version, startDate: await vnDay(gv, offset) });
}
export async function deadline(gv: Page, cls: string, setId: string, offset = 0) {
  return api(gv, 'PUT', `/api/classes/${cls}/deadlines`, { target: { setId }, date: await vnDay(gv, offset) });
}
export const hideExercises = (gv: Page, cls: string, lesson: string, hidden = true) =>
  api(gv, 'PUT', `/api/classes/${cls}/visibility`, { hidden, scope: { kind: 'section', lessonId: lesson, section: 'exercise' } });
/** A submission with a chosen score (dev stand-in of 005). */
export async function submit(hv: Page, cls: string, setId: string, score: number, maxScore = 10) {
  const r = await call(hv, 'POST', `/api/dev/classes/${cls}/sets/${setId}/submit`, { score, maxScore });
  expect(r.status, JSON.stringify(r.body)).toBe(200);
}

/* ---------- photos ---------- */

/** A valid cropped photo (avatar 256 × 256 / cover 1500 × 500 JPEG) drawn in the page, as the cropper would upload. */
export async function photoBytes(page: Page, kind: 'avatar' | 'cover', colour = '#c0392b'): Promise<Buffer> {
  const b64 = await page.evaluate(
    async ({ kind, colour }) => {
      const c = document.createElement('canvas');
      c.width = kind === 'avatar' ? 256 : 1500;
      c.height = kind === 'avatar' ? 256 : 500;
      const g = c.getContext('2d')!;
      g.fillStyle = colour;
      g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = '#ffffff';
      g.fillRect(c.width / 4, c.height / 4, c.width / 2, c.height / 2);
      const blob: Blob = await new Promise((r) => c.toBlob((b) => r(b!), 'image/jpeg', 0.86));
      const buf = new Uint8Array(await blob.arrayBuffer());
      let s = '';
      for (const x of buf) s += String.fromCharCode(x);
      return btoa(s);
    },
    { kind, colour },
  );
  return Buffer.from(b64, 'base64');
}
/** Saves a photo through the API like the cropper's upload (precondition). Returns the stored photo `{ url, … }`. */
export async function savePhoto(page: Page, kind: 'avatar' | 'cover', colour?: string) {
  if (page.url() === 'about:blank') await page.goto('/khong-tim-thay');
  const bytes = await photoBytes(page, kind, colour);
  const res = await page.request.post(`/api/me/profile/photos/${kind}`, {
    headers: { Origin: ORIGIN, 'Content-Type': 'application/octet-stream' },
    data: bytes,
  });
  const text = await res.text();
  return { status: res.status(), body: text ? JSON.parse(text) : null };
}
export const myProfile = (hv: Page) => api<any>(hv, 'GET', '/api/me/profile');

/* ---------- fixtures (specs/011-student-profile/testing/fixtures, made in the browser when missing) ---------- */

export const FIXTURES = join(dirname(fileURLToPath(import.meta.url)), '..', 'fixtures');
export const fixture = (name: string) => join(FIXTURES, name);

/** EXIF APP1 segment: Orientation 6, Make / Model of a camera and a GPS position (big-endian TIFF). */
function exifApp1(): Buffer {
  const parts: number[] = [];
  const u16 = (v: number) => parts.push((v >> 8) & 255, v & 255);
  const u32 = (v: number) => parts.push((v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255);
  const make = Buffer.from('QA-Camera\0', 'ascii'); // 10 bytes
  const model = Buffer.from('QA-Phone-X\0', 'ascii'); // 11 bytes
  // layout (offsets from the TIFF header): 8 IFD0 (4 entries) → 8 + 2 + 4*12 + 4 = 62: make (10) → 72: model (11) → 84 (pad to even 84)
  // GPS IFD at 84: 4 entries → 84 + 2 + 48 + 4 = 138: lat rationals (24) → 162: lon rationals (24) → 186
  parts.push(0x4d, 0x4d); // MM
  u16(42);
  u32(8);
  u16(4); // IFD0 entries
  // Make
  u16(0x010f); u16(2); u32(make.length); u32(62);
  // Model
  u16(0x0110); u16(2); u32(model.length); u32(72);
  // Orientation = 6
  u16(0x0112); u16(3); u32(1); u16(6); u16(0);
  // GPS IFD pointer
  u16(0x8825); u16(4); u32(1); u32(84);
  u32(0); // next IFD
  parts.push(...make, ...model, 0); // 62..84 (10 + 11 + 1 pad)
  u16(4); // GPS entries
  u16(0x0001); u16(2); u32(2); parts.push(0x4e, 0, 0, 0); // GPSLatitudeRef "N"
  u16(0x0002); u16(5); u32(3); u32(138); // GPSLatitude
  u16(0x0003); u16(2); u32(2); parts.push(0x45, 0, 0, 0); // GPSLongitudeRef "E"
  u16(0x0004); u16(5); u32(3); u32(162); // GPSLongitude
  u32(0);
  for (const [n, d] of [[21, 1], [1, 1], [4500, 100]]) { u32(n!); u32(d!); } // 21° 1' 45" N (Hà Nội)
  for (const [n, d] of [[105, 1], [51, 1], [1200, 100]]) { u32(n!); u32(d!); } // 105° 51' 12" E
  const tiff = Buffer.from(parts);
  const body = Buffer.concat([Buffer.from('Exif\0\0', 'ascii'), tiff]);
  const len = body.length + 2;
  return Buffer.concat([Buffer.from([0xff, 0xe1, (len >> 8) & 255, len & 255]), body]);
}
/** Inserts APP1 right after SOI (dropping a JFIF APP0 if present). */
function withExif(jpeg: Buffer): Buffer {
  let rest = jpeg.subarray(2);
  if (rest[0] === 0xff && rest[1] === 0xe0) rest = rest.subarray(2 + rest.readUInt16BE(2));
  return Buffer.concat([Buffer.from([0xff, 0xd8]), exifApp1(), rest]);
}
/** Animated WebP (2 frames) from two still lossy WebPs. */
function animatedWebp(a: Buffer, b: Buffer, w: number, h: number): Buffer {
  const chunk = (fourcc: string, data: Buffer) => {
    const head = Buffer.alloc(8);
    head.write(fourcc, 0, 'ascii');
    head.writeUInt32LE(data.length, 4);
    return Buffer.concat([head, data, data.length % 2 ? Buffer.from([0]) : Buffer.alloc(0)]);
  };
  const u24 = (v: number) => Buffer.from([v & 255, (v >> 8) & 255, (v >> 16) & 255]);
  // only the image chunks of a still WebP (ALPH, VP8 , VP8L): a frame must not carry VP8X / ICCP
  const stillChunks = (webp: Buffer) => {
    const keep: Buffer[] = [];
    for (let i = 12; i + 8 <= webp.length; ) {
      const id = webp.toString('ascii', i, i + 4);
      const n = webp.readUInt32LE(i + 4);
      const end = i + 8 + n + (n % 2);
      if (id === 'ALPH' || id === 'VP8 ' || id === 'VP8L') keep.push(webp.subarray(i, end));
      i = end;
    }
    return Buffer.concat(keep);
  };
  const vp8x = Buffer.concat([Buffer.from([0x02, 0, 0, 0]), u24(w - 1), u24(h - 1)]);
  const anim = Buffer.from([0, 0, 0, 0, 0, 0]); // background, loop forever
  const frame = (still: Buffer) =>
    chunk('ANMF', Buffer.concat([u24(0), u24(0), u24(w - 1), u24(h - 1), u24(500), Buffer.from([0]), stillChunks(still)]));
  const body = Buffer.concat([Buffer.from('WEBP', 'ascii'), chunk('VP8X', vp8x), chunk('ANIM', anim), frame(a), frame(b)]);
  const head = Buffer.alloc(8);
  head.write('RIFF', 0, 'ascii');
  head.writeUInt32LE(body.length, 4);
  return Buffer.concat([head, body]);
}

async function draw(page: Page, spec: { w: number; h: number; type: string; q?: number; style: string }): Promise<Buffer> {
  const b64 = await page.evaluate(async (s) => {
    const c = document.createElement('canvas');
    c.width = s.w;
    c.height = s.h;
    const g = c.getContext('2d')!;
    if (s.style === 'noise-halves') {
      // stored pixels: top half red-ish, bottom half blue-ish, both full of noise (a big file); EXIF 6 turns them right
      const img = g.createImageData(s.w, s.h);
      for (let y = 0; y < s.h; y++)
        for (let x = 0; x < s.w; x++) {
          const i = (y * s.w + x) * 4;
          const n = Math.random() * 90;
          const top = y < s.h / 2;
          img.data[i] = top ? 165 + n : n;
          img.data[i + 1] = n;
          img.data[i + 2] = top ? n : 165 + n;
          img.data[i + 3] = 255;
        }
      g.putImageData(img, 0, 0);
    } else {
      const grad = g.createLinearGradient(0, 0, s.w, s.h);
      grad.addColorStop(0, s.style === 'green' ? '#1e8449' : s.style === 'red' ? '#c0392b' : '#2e86c1');
      grad.addColorStop(1, s.style === 'green' ? '#27ae60' : s.style === 'red' ? '#e74c3c' : '#f1c40f');
      g.fillStyle = s.style === 'red' ? '#d62020' : s.style === 'green' ? '#20a040' : grad;
      g.fillRect(0, 0, s.w, s.h);
      if (s.style === 'grad') {
        g.fillStyle = '#ffffff';
        g.font = `${Math.round(s.h / 5)}px sans-serif`;
        g.fillText('QA 011', s.w / 10, s.h / 2);
      }
    }
    const blob: Blob = await new Promise((r) => c.toBlob((b) => r(b!), s.type, s.q));
    const buf = new Uint8Array(await blob.arrayBuffer());
    let out = '';
    for (let i = 0; i < buf.length; i += 0x8000) out += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    return btoa(out);
  }, spec);
  return Buffer.from(b64, 'base64');
}

/** Makes every missing fixture of test-cases.md (needs a page of the app open). */
export async function ensureFixtures(page: Page) {
  mkdirSync(FIXTURES, { recursive: true });
  const need = (n: string) => !existsSync(fixture(n));
  if (page.url() === 'about:blank') await page.goto('/khong-tim-thay');
  if (need('avatar-4mb.jpg')) {
    let q = 0.93;
    let jpg = await draw(page, { w: 2000, h: 2000, type: 'image/jpeg', q, style: 'noise-halves' });
    for (let k = 0; k < 6 && (jpg.length < 3.5e6 || jpg.length > 4.6e6); k++) {
      q = jpg.length < 3.5e6 ? Math.min(1, q + 0.03) : q - 0.04;
      jpg = await draw(page, { w: 2000, h: 2000, type: 'image/jpeg', q, style: 'noise-halves' });
    }
    writeFileSync(fixture('avatar-4mb.jpg'), withExif(jpg));
  }
  if (need('cover-2400x1200.png')) writeFileSync(fixture('cover-2400x1200.png'), await draw(page, { w: 2400, h: 1200, type: 'image/png', style: 'grad' }));
  if (need('cover-800x250.png')) writeFileSync(fixture('cover-800x250.png'), await draw(page, { w: 800, h: 250, type: 'image/png', style: 'grad' }));
  if (need('small-150.png')) writeFileSync(fixture('small-150.png'), await draw(page, { w: 150, h: 150, type: 'image/png', style: 'grad' }));
  if (need('huge-9000x100.png')) writeFileSync(fixture('huge-9000x100.png'), await draw(page, { w: 9000, h: 100, type: 'image/png', style: 'grad' }));
  if (need('exactly-10mb.jpg') || need('over-10mb.jpg')) {
    const base = await draw(page, { w: 1200, h: 1200, type: 'image/jpeg', q: 0.9, style: 'grad' });
    const exact = Buffer.concat([base, Buffer.alloc(10 * 1024 * 1024 - base.length)]); // bytes after EOI: still a valid JPEG
    writeFileSync(fixture('exactly-10mb.jpg'), exact);
    writeFileSync(fixture('over-10mb.jpg'), Buffer.concat([exact, Buffer.alloc(1)]));
  }
  if (need('fake.jpg'))
    writeFileSync(
      fixture('fake.jpg'),
      Buffer.from('%PDF-1.4\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n2 0 obj << /Type /Pages /Kids [] /Count 0 >> endobj\ntrailer << /Root 1 0 R >>\n%%EOF\n', 'ascii'),
    );
  if (need('broken.jpg')) {
    const head = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00]);
    const junk = Buffer.alloc(40_000);
    for (let i = 0; i < junk.length; i++) junk[i] = (i * 7919 + 13) % 251;
    writeFileSync(fixture('broken.jpg'), Buffer.concat([head, junk]));
  }
  if (need('anim.webp')) {
    const a = await draw(page, { w: 400, h: 400, type: 'image/webp', q: 0.9, style: 'red' });
    const b = await draw(page, { w: 400, h: 400, type: 'image/webp', q: 0.9, style: 'green' });
    writeFileSync(fixture('anim.webp'), animatedWebp(a, b, 400, 400));
  }
}
export const readFixture = (name: string) => readFileSync(fixture(name));

/* ---------- reading pictures ---------- */

/** Average colour of the rectangle (fractions of the canvas) of the crop frame's canvas. */
export async function cropColour(page: Page, fx: number, fy: number, fw: number, fh: number): Promise<[number, number, number]> {
  return page.evaluate(
    ({ fx, fy, fw, fh }) => {
      const c = document.querySelector('.crop-frame canvas') as HTMLCanvasElement;
      const g = c.getContext('2d')!;
      const d = g.getImageData(Math.round(c.width * fx), Math.round(c.height * fy), Math.max(1, Math.round(c.width * fw)), Math.max(1, Math.round(c.height * fh))).data;
      let r = 0, gg = 0, b = 0;
      const n = d.length / 4;
      for (let i = 0; i < d.length; i += 4) { r += d[i]!; gg += d[i + 1]!; b += d[i + 2]!; }
      return [r / n, gg / n, b / n] as [number, number, number];
    },
    { fx, fy, fw, fh },
  );
}
/** Decodes an image URL (fetched with the page's cookies) → size and average colour of a region. */
export async function imageInfo(page: Page, url: string, region: [number, number, number, number] = [0.45, 0.45, 0.1, 0.1]) {
  return page.evaluate(
    async ({ url, region }) => {
      const r = await fetch(url, { credentials: 'same-origin' });
      const blob = await r.blob();
      const bmp = await createImageBitmap(blob);
      const c = document.createElement('canvas');
      c.width = bmp.width;
      c.height = bmp.height;
      const g = c.getContext('2d')!;
      g.drawImage(bmp, 0, 0);
      const [fx, fy, fw, fh] = region;
      const d = g.getImageData(Math.round(bmp.width * fx), Math.round(bmp.height * fy), Math.max(1, Math.round(bmp.width * fw)), Math.max(1, Math.round(bmp.height * fh))).data;
      let rr = 0, gg = 0, bb = 0;
      const n = d.length / 4;
      for (let i = 0; i < d.length; i += 4) { rr += d[i]!; gg += d[i + 1]!; bb += d[i + 2]!; }
      return { status: r.status, size: blob.size, type: blob.type, width: bmp.width, height: bmp.height, colour: [rr / n, gg / n, bb / n] };
    },
    { url, region },
  );
}
/** JPEG segment markers up to SOS (to prove there is no APP1 / EXIF). */
export function jpegMarkers(buf: Buffer): string[] {
  const out: string[] = [];
  let i = 2;
  while (i + 4 <= buf.length && buf[i] === 0xff) {
    const m = buf[i + 1]!;
    out.push(m.toString(16).toUpperCase());
    if (m === 0xda) break;
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return out;
}

/* ---------- screens ---------- */

/** The "Lớp đang học" block of S10 / "Lớp học chung" of S12 and its class rows. */
export const classesBlock = (page: Page, title: RegExp | string = 'Lớp đang học') =>
  page.getByRole('region', { name: title });
export const classRow = (page: Page, name: string) =>
  page.locator('li.pf-class', { has: page.getByRole('link', { name, exact: true }) });
/** Text lines of a class row (normalised whitespace). */
export async function rowText(page: Page, name: string) {
  return ((await classRow(page, name).innerText()) ?? '').replace(/\s+/g, ' ').trim();
}

/* ---------- 001: sign-in through A01 ---------- */

/** Signs in on A01 like a user (`returnTo` kept by the app). */
export async function loginA01(page: Page, email: string, password: string) {
  await call(page, 'DELETE', '/api/dev/throttles');
  if (!/\/dang-nhap/.test(page.url())) await page.goto('/dang-nhap');
  await page.getByLabel('Email', { exact: true }).fill(email);
  await page.getByLabel('Mật khẩu', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
}
/** Sets the HV's own password through the API (precondition), from the mailed one. */
export async function setOwnPassword(browser: Browser, hv: { id: string; email: string }, password: string) {
  const { page } = await newCtx(browser);
  await page.goto('/dang-nhap');
  const mailed = await mailedPassword(page, hv.email);
  await api(page, 'POST', '/api/dev/session', { role: 'HV', userId: hv.id }, 201);
  await api(page, 'POST', '/api/account/password', { currentPassword: mailed, newPassword: password, newPasswordConfirm: password });
  await page.context().close();
}

/* ---------- S10 photo sheet / cropper ---------- */

export const PICKER_LINE = 'Chọn ảnh từ thiết bị (JPG, PNG, WebP · tối đa 10 MB) hoặc chụp ảnh mới.';
/** Opens the sheet of a camera button. */
export async function openSheet(page: Page, kind: 'avatar' | 'cover') {
  const title = kind === 'avatar' ? 'Đổi ảnh đại diện' : 'Đổi ảnh bìa';
  await page.locator('[data-screen="S10"]').getByRole('button', { name: title, exact: true }).click();
  const sheet = page.getByRole('dialog', { name: title });
  await expect(sheet).toBeVisible();
  return sheet;
}
/** Picks `file` through "Chọn ảnh từ thiết bị" of the open sheet (the hidden file input of that row). */
export async function pick(page: Page, file: string | { name: string; mimeType: string; buffer: Buffer }) {
  await page.getByLabel('Chọn ảnh từ thiết bị', { exact: true }).setInputFiles(typeof file === 'string' ? fixture(file) : file);
}
export const cropper = (page: Page, kind: 'avatar' | 'cover') =>
  page.getByRole('dialog', { name: kind === 'avatar' ? 'Cắt ảnh đại diện' : 'Cắt ảnh bìa' });
export const zoomSlider = (page: Page) => page.locator('.crop-zoom input[type="range"]');
/** Share of the crop canvas whose pixels are reddish (r > b), to see where the view is. */
export async function redShare(page: Page): Promise<number> {
  return page.evaluate(() => {
    const c = document.querySelector('.crop-frame canvas') as HTMLCanvasElement;
    const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
    let red = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i]! > d[i + 2]!) red++;
    return red / (d.length / 4);
  });
}
/** The S10 header's avatar / cover picture address (null = default). */
export async function headerPhoto(page: Page, kind: 'avatar' | 'cover') {
  const s10 = page.locator('[data-screen="S10"] .pf-head');
  const img = kind === 'avatar' ? s10.locator('.pf-av img') : s10.locator('img.pf-cover__img');
  return (await img.count()) ? img.first().getAttribute('src') : null;
}

/* ---------- avatars on screens ---------- */

/** Initials, colours and contrast of the default avatar of `name` (the `.avatar` named by it, or inside the S10 / S12 ring). */
export async function avatarLook(scope: Page | ReturnType<Page['locator']>, name: string) {
  const loc = (scope as Page).locator(`.avatar[aria-label="${name}"], [aria-label="Ảnh đại diện của ${name}"] .avatar`).filter({ visible: true }).first();
  await expect(loc).toBeVisible({ timeout: 15_000 });
  return loc.evaluate((e) => {
    const rgb = (s: string) => (s.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
    const lum = (c: number[]) => {
      const f = (v: number) => {
        const x = v / 255;
        return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * f(c[0]!) + 0.7152 * f(c[1]!) + 0.0722 * f(c[2]!);
    };
    const cs = getComputedStyle(e);
    const text = (e.querySelector('span') as HTMLElement | null) ?? (e as HTMLElement);
    const fg = rgb(getComputedStyle(text).color);
    const bg = rgb(cs.backgroundColor);
    const [l1, l2] = [lum(fg), lum(bg)].sort((a, b) => b - a);
    return {
      initials: (e.textContent ?? '').trim(),
      img: !!e.querySelector('img'),
      bg: cs.backgroundColor,
      fg: getComputedStyle(text).color,
      contrast: Math.round(((l1! + 0.05) / (l2! + 0.05)) * 100) / 100,
    };
  });
}
