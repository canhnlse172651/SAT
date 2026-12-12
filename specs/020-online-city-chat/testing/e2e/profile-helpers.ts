/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped data-attribute JSON */
// Steps shared by the V26-106 "Hồ sơ" scripts (TC-118 … TC-126). Not a test file.
import { type Page, expect } from '@playwright/test';
import { api, player, state, village } from './helpers';

/** The open "Hồ sơ" box (a Dialog with the class `city-profile`; its accessible name is the HV's Họ tên). */
export const profileBox = (page: Page) => page.locator('.overlay__panel.city-profile');
/** The AC-3.1 player card (same dark frame, without `city-profile`). */
export const playerCard = (page: Page) => page.locator('.overlay__panel.city-card:not(.city-profile)');

/** Taps the body of another HV's chibi at its projected point (`[data-city].players[].sx, sy`), no drag. */
export async function tapBody(page: Page, id: string) {
  await expect.poll(async () => (await player(page, id))?.sx ?? null, { timeout: 8000 }).not.toBeNull();
  const p = await player(page, id);
  await page.mouse.click(p.sx, p.sy);
}
/** Waits until `[data-city].profile` = { id, status } (≤ `timeout`), returns the ms it took. */
export async function waitProfile(page: Page, id: string, status = 'ok', timeout = 2000): Promise<number> {
  const t0 = Date.now();
  // `[data-city]` is rewritten every 200 ms: allow that on top of the budget
  await expect.poll(async () => (await state(page)).profile, { timeout: timeout + 600, intervals: [50] }).toEqual({ id, status });
  return Date.now() - t0;
}
export const goal = async (page: Page) => (await village(page)).goal ?? null;

/** VN day `offset` days from the server's today (yyyy-mm-dd). */
export async function vnDay(page: Page, offset = 0) {
  const r = await page.request.get('/api/health');
  const date = r.headers()['date'];
  const now = date ? new Date(date) : new Date();
  return new Date(now.getTime() + 7 * 3600_000 + offset * 86_400_000).toISOString().slice(0, 10);
}
/** A class of the GV's workspace with the given HVs, starting `startOffset` days from today. */
export async function newClass(gv: Page, curriculumId: string, studentIds: string[], name: string, startOffset = -1) {
  const c = await api<{ id: string }>(gv, 'POST', '/api/classes', {
    name,
    startDate: await vnDay(gv, startOffset),
    curriculumId,
    studentIds,
    createKey: crypto.randomUUID(),
  });
  return { id: c.id, name };
}
export const curriculum = async (gv: Page, name: string) => (await api<{ id: string }>(gv, 'POST', '/api/curricula', { name, hsk: 1 })).id;

/** A valid cropped photo (avatar 256 × 256 / cover 1500 × 500 JPEG), uploaded like 011's cropper (precondition). */
export async function savePhoto(page: Page, kind: 'avatar' | 'cover', colour = '#c0392b') {
  if (!page.url().startsWith('http')) await page.goto('/khong-tim-thay');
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
  const res = await page.request.post(`/api/me/profile/photos/${kind}`, {
    headers: { Origin: new URL(page.url()).origin, 'Content-Type': 'application/octet-stream' },
    data: Buffer.from(b64, 'base64'),
  });
  expect(res.status(), `photo ${kind}: ${await res.text()}`).toBeLessThan(300);
}

/** Records every toast text shown on `page` from now on (window.__toasts). */
export async function watchToasts(page: Page) {
  await page.evaluate(() => {
    const w = window as any;
    w.__toasts = [];
    const seen = new WeakSet<Element>();
    const scan = () =>
      document.querySelectorAll('.toast__msg').forEach((el) => {
        if (!seen.has(el)) {
          seen.add(el);
          w.__toasts.push(el.textContent);
        }
      });
    scan();
    new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  });
}
export const toasts = (page: Page): Promise<string[]> => page.evaluate(() => (window as any).__toasts ?? []);
