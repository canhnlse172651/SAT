/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API / data-attribute JSON */
// Shared steps of the 011 QA scripts for REQ-16 – REQ-19 ("Nhân vật của tôi", TC-042 – TC-088). Not a test file.
import { readFileSync } from 'node:fs';
import { type Browser, type Locator, type Page, expect } from '@playwright/test';
import { STARTER_FIGURES, describeFigure, drawableOf, encodeFigure } from '../../../../packages/shared/src/chibi';
import { STORE_ITEMS } from '../../../../packages/shared/src/store';
import { api, gv, uid } from '../../../019-entertainment-village-map/testing/e2e/helpers';
import { S10, ownedPart, wardrobe } from './helpers';

export { STARTER_FIGURES, describeFigure, drawableOf, encodeFigure, STORE_ITEMS };

export const DIRTY = 'Có thay đổi chưa lưu';
export const SAVED = 'Đã lưu nhân vật.';
export const RESET_DONE = 'Đã đặt lại nhân vật mặc định.';
export const INVALID = 'Không lưu được nhân vật: lựa chọn không hợp lệ. Vui lòng tải lại trang.';
export const SAVE_FAILED = 'Không lưu được nhân vật. Vui lòng thử lại.';
export const LOAD_ERROR = 'Không tải được nhân vật. Vui lòng thử lại.';
export const ITEMS_ERROR = 'Không tải được trang bị của bạn. Vui lòng thử lại.';
export const NO_3D = 'Thiết bị của bạn không hiển thị được hình 3D. Bạn vẫn có thể chọn và lưu nhân vật.';
export const CONFIRM_RESET =
  'Đặt lại nhân vật về mặc định? Bạn cùng lớp sẽ thấy nhân vật mặc định trên bảng xếp hạng. Trang bị đã mua vẫn còn trong Trang bị của tôi.';
export const SEEN_BY = 'Bạn cùng lớp sẽ thấy nhân vật này trên bảng xếp hạng.';
export const PICK_BASE = 'Chọn Nam hoặc Nữ để bắt đầu tùy chỉnh.';
export const DEFAULT_ALT =
  'Nhân vật: Mặc định, Màu da: Sáng, Tóc bob màu Đen, Nón: Không, Áo: Áo phông, Quần / Váy: Quần short, Phụ kiện: Không, Giày dép: Giày thể thao';
export const FEMALE_ALT =
  'Nhân vật: Nữ, Màu da: Sáng, Tóc dài màu Đen, Nón: Không, Áo: Áo phông, Quần / Váy: Quần short, Phụ kiện: Không, Giày dép: Giày thể thao';
export const ALL34 = STORE_ITEMS.map((i) => i.id);

/** The S10 area's 3D host (carries data-figure, data-figure-code, data-animate, data-rotation, data-fps). */
export const area = (page: Page) => page.locator('.pf-figure .fg-canvas');
export const areaImg = (page: Page) => page.locator('.pf-figure').getByRole('img');
/** The dialog preview's 3D host. */
export const preview = (page: Page) => wardrobe(page).locator('.fg-canvas');
export const previewImg = (page: Page) => wardrobe(page).locator('.fg-modal__preview').getByRole('img');
export const saveBtn = (page: Page) => wardrobe(page).getByRole('button', { name: 'Lưu', exact: true });
export const discardBtn = (page: Page) => wardrobe(page).getByRole('button', { name: 'Hủy thay đổi', exact: true });
export const resetBtn = (page: Page) => wardrobe(page).getByRole('button', { name: 'Đặt lại mặc định', exact: true });
export const closeBtn = (page: Page) => wardrobe(page).getByRole('button', { name: 'Đóng', exact: true });
export const dirtyLine = (page: Page) => wardrobe(page).getByText(DIRTY, { exact: true });
export const radio = (page: Page, name: string) => wardrobe(page).getByRole('radio', { name, exact: true });
export const openBtn = (page: Page) => page.getByRole('button', { name: 'Nhân vật của tôi', exact: true });

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** A "Trang bị của tôi" tile by item name (its accessible name is "<tên>[, Cao cấp][, Đang mặc]"). */
export const tile = (page: Page, name: string) =>
  ownedPart(page).getByRole('button', { name: new RegExp(`^${esc(name)}(, |$)`) });
export const tiles = (page: Page) => ownedPart(page).locator('button.fg-tile');
export const tileNames = (page: Page) => tiles(page).evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') ?? ''));

export const fig = (loc: Locator) => loc.getAttribute('data-figure');
/** Waits until the host carries a data-figure (the lazy 3D chunk mounted). */
export async function drawn(loc: Locator, timeout = 30_000) {
  await expect(loc).toHaveAttribute('data-figure', /Nhân vật: /, { timeout });
}
/** S10, then "Nhân vật của tôi" → the dialog with its preview drawn and the items loaded. */
export async function openDialog(page: Page, from = true) {
  if (from) await page.goto(S10);
  await openBtn(page).click();
  await expect(wardrobe(page)).toBeVisible();
  await drawn(preview(page));
  await expect(ownedPart(page).locator('[data-testid="skeleton"], .skeleton')).toHaveCount(0, { timeout: 15_000 });
}

/** A full 13-key figure body from a starter set. */
export const body = (base: 'male' | 'female', changes: Record<string, string> = {}) => ({ ...STARTER_FIGURES[base], ...changes });
export async function saveFigure(page: Page, b: Record<string, string>) {
  return api(page, 'PUT', '/api/me/figure', b);
}
export const myFigure = (page: Page) => api(page, 'GET', '/api/me/figure');
export const myItems = async (page: Page) => (await api<{ itemIds: string[] }>(page, 'GET', '/api/me/figure/items')).itemIds;

/** "K12": a class of the seeded workspace (Đang học, started yesterday) with the given HVs; returns its id and the GV page. */
export async function k12(browser: Browser, tc: string, studentIds: string[]) {
  const g = await gv(browser);
  const cur = await api<{ id: string }>(g.page, 'POST', '/api/curricula', { name: `${tc} GT ${uid()}`, hsk: 1 });
  const now = Date.now();
  const day = new Date(now + 7 * 3600_000 - 86_400_000).toISOString().slice(0, 10);
  const cls = await api<{ id: string; name: string }>(g.page, 'POST', '/api/classes', {
    name: `${tc} HSK1-K12 ${uid()}`,
    startDate: day,
    curriculumId: cur.id,
    studentIds,
    createKey: crypto.randomUUID(),
  });
  return { id: cls.id, name: cls.name, gv: g.page };
}
/** S09 of a class: the figure codes on the stage ("-" = default), in API order (podium then crowd). */
export async function stageCodes(page: Page, cls: string, reload = true) {
  if (reload) await page.goto(`/hv/xep-hang?lop=${cls}`);
  const host = page.locator('[data-figures]');
  await expect(host).toBeAttached({ timeout: 30_000 });
  return ((await host.getAttribute('data-figures')) ?? '').split(' ');
}
/** The code a given HV has on a class's ranking (looked up by its short name in the API crowd). */
export async function rankingCodeOf(viewer: Page, cls: string, nameStart: string) {
  const r = await api<any>(viewer, 'GET', `/api/learn/ranking/${cls}`);
  return r.figures;
}

/** The server log (needs the QA server started with LOG_LEVEL=info, output in SAT_QA_SERVER_LOG). */
export function serverLogLines(): any[] {
  const file = process.env['SAT_QA_SERVER_LOG'];
  expect(file, 'SAT_QA_SERVER_LOG (QA server started with LOG_LEVEL=info and its output file) — the log step is blocked without it').toBeTruthy();
  return readFileSync(file!, 'utf8')
    .split(/\r?\n/)
    .filter((l) => l.startsWith('{'))
    .map((l) => JSON.parse(l));
}

/** Read-only look at the QA server's database (SAT_QA_MONGO, e.g. mongodb://127.0.0.1:58970/sat-e2e): owned items' sources. */
export async function ownedEntries(userId: string): Promise<{ itemId: string; source: string }[]> {
  const uri = process.env['SAT_QA_MONGO'];
  expect(uri, 'SAT_QA_MONGO (the QA server database) — the item source "Quà chuyển đổi" is not shown by any API or screen').toBeTruthy();
  const { MongoClient, ObjectId } = await import('mongodb');
  const c = await MongoClient.connect(uri!);
  try {
    const w = await c.db().collection('game_wallets').findOne({ userId: new ObjectId(userId) });
    return ((w?.['owned'] as any[]) ?? []).map((o) => ({ itemId: o.itemId, source: o.source }));
  } finally {
    await c.close();
  }
}
export async function txCount(userId: string): Promise<number> {
  const uri = process.env['SAT_QA_MONGO'];
  expect(uri, 'SAT_QA_MONGO').toBeTruthy();
  const { MongoClient, ObjectId } = await import('mongodb');
  const c = await MongoClient.connect(uri!);
  try {
    return await c.db().collection('coin_transactions').countDocuments({ userId: new ObjectId(userId) });
  } finally {
    await c.close();
  }
}
