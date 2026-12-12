/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API / data-attribute JSON */
// Shared steps of the 011 QA scripts. Not a test file. V26-105 (2026-12-09): "Đến Cửa hàng" of "Nhân vật của tôi" opens the S26
// map of 019 and walks the chibi to the "Cửa hàng" door — the S26 readers come from 019's QA helpers (same server, same hooks).
import { type Page, expect } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import {
  api, dismissMapBoxes, near, recorded, village, waitMapShown,
} from '../../../019-entertainment-village-map/testing/e2e/helpers';

export {
  HD, PHONE, WARDROBE, addresses, api, bodyPoint, bringIntoView, closeExtra, closeOpened, evidence, newHv, recorded,
  startRecorder, village, wardrobe, wardrobeStoreButton,
} from '../../../019-entertainment-village-map/testing/e2e/helpers';
export { STARTER_FIGURES };

export const S10 = '/hv/ho-so';
export const NO_ITEMS = 'Bạn chưa có trang bị nào. Chơi trò chơi để nhận xu và mua trang bị ở Cửa hàng.';
export const noItemsFor = (base: string) => `Bạn chưa có trang bị nào cho nhân vật ${base}. Mua thêm ở Cửa hàng.`;
export const LEAVE_FIGURE = 'Bạn có thay đổi nhân vật chưa lưu. Rời đi mà không lưu?';

/** Precondition: the signed-in HV owns exactly `owned` (017 dev wallet). */
export async function own(page: Page, owned: string[]) {
  await api(page, 'POST', '/api/dev/game/wallet', { owned });
}
/** The "Trang bị của tôi" part of the dialog. */
export const ownedPart = (page: Page) => page.getByRole('region', { name: 'Trang bị của tôi' }).or(page.locator('.fg-owned'));

/**
 * After a "Đến Cửa hàng": the dialog closed, S26 "Giải trí" open; 020 / 023 boxes closed like a user if they show; the chibi
 * walks to the "Cửa hàng" door (goal = door, "Cửa hàng" highlighted while walking) and stops there; never S24.
 * Needs startRecorder() before the click and addresses() on the page.
 */
export async function walkedToStore(page: Page, urls: string[], what: string) {
  await expect(page.getByRole('dialog', { name: 'Nhân vật của tôi' }), `${what}: the dialog closed`).toHaveCount(0);
  await waitMapShown(page);
  await page.mouse.move(1, 1);
  await dismissMapBoxes(page);
  await expect.poll(async () => { const v = await village(page); return v.goal === null && !v.player.walking && (await recorded(page)).some((s) => s.v?.player?.walking); }, { timeout: 60_000 }).toBe(true);
  const rec = await recorded(page);
  const v = await village(page);
  const d = v.doors.store as number[];
  const walking = rec.filter((s) => s.v?.player?.walking);
  console.log(`[011] ${what}: ${walking.length} walking reads; goals ${[...new Set(walking.map((s) => JSON.stringify(s.v.goal)))]}; highlights ${[...new Set(walking.map((s) => s.v.highlight))]}; end ${JSON.stringify(v.player)}`);
  expect(walking.length, `${what}: the chibi walks`).toBeGreaterThan(5);
  for (const s of walking) {
    expect(near(s.v.goal, d[0]!, d[1]!, 0.05), `${what} t=${s.t}: the goal in front of the "Cửa hàng" door`).toBe(true);
    expect(s.v.highlight, `${what} t=${s.t}: "Cửa hàng" highlighted`).toBe('store');
  }
  expect(near(v.player, d[0]!, d[1]!, 0.3), `${what}: stopped at the door`).toBe(true);
  await expect(page).toHaveURL(/\/giai-tri$/);
  expect([...urls, ...rec.map((s) => s.url)].filter((u) => u.startsWith('/tu-hoc/cua-hang')), `${what}: never /tu-hoc/cua-hang`).toEqual([]);
}
