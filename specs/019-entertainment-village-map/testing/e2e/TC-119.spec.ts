/* eslint-disable @typescript-eslint/no-explicit-any */
// V26-105 (2026-12-09): the walk to the Store waits for 020's "Quy tắc trò chuyện" and 023's "Nhiệm vụ hôm nay" boxes.
import { type Page, expect, test } from '@playwright/test';
import {
  PHONE, api, chooseToStore, closeExtra, closeOpened, evidence, near, recorded, recorderNow, storeWalkHv, waitMapShown,
} from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const RULES = 'Quy tắc trò chuyện';
const DAILY = 'Nhiệm vụ hôm nay';

/** While a box is open: every [data-village] read for `ms` shows the chibi standing at the spawn, no goal. */
async function holdsStill(page: Page, ms: number, what: string) {
  const from = await recorderNow(page);
  await page.waitForTimeout(ms);
  const rec = (await recorded(page)).filter((s) => s.t >= from && s.v && /^(3d|still)$/.test(s.v.scene));
  expect(rec.length, `${what}: reads`).toBeGreaterThan(ms / 250); // ≈ every 100 ms; the page timer is late while the map draws
  for (const s of rec) {
    expect(s.v.player.walking, `${what} t=${s.t}: walking`).toBe(false);
    expect(near(s.v.player, s.v.spawn.x, s.v.spawn.z, 0.05), `${what} t=${s.t}: at the spawn ${JSON.stringify(s.v.player)}`).toBe(true);
    expect(s.v.goal, `${what} t=${s.t}: no goal`).toBeNull();
  }
}
/** Closes the last box with `button`; within ≤ 600 ms the goal is the Store door, "Cửa hàng" highlighted, the chibi walking. */
async function startsAfter(page: Page, button: string, what: string) {
  const from = await recorderNow(page);
  await page.getByRole('button', { name: button }).click();
  await page.mouse.move(1, 1);
  await page.waitForTimeout(2500);
  const rec = (await recorded(page)).filter((s) => s.t >= from);
  const closed = rec.find((s) => s.dialogs.length === 0);
  expect(closed, `${what}: the box closed`).toBeTruthy();
  const set = rec.find((s) => s.v?.goal);
  expect(set, `${what}: a goal was set`).toBeTruthy();
  const door = set!.v.door as number[];
  console.log(`[TC-119] ${what}: box closed at +${closed!.t - from} ms, goal at +${set!.t - from} ms (${set!.t - closed!.t} ms after the box closed)`);
  expect(set!.t - closed!.t, `${what}: goal ≤ 600 ms after the box closed`).toBeLessThanOrEqual(600);
  expect(near(set!.v.goal, door[0]!, door[1]!, 0.05), `${what}: goal = doors.store`).toBe(true);
  const walking = rec.filter((s) => s.v?.player?.walking);
  expect(walking.length, `${what}: the chibi walks`).toBeGreaterThan(3);
  for (const s of walking) expect(s.v.highlight, `${what} t=${s.t}: highlight`).toBe('store');
}

test('[019:AC-17.3] TC-119 the walk to the Store starts only once the rules box and the daily box are closed', async ({ browser }) => {
  test.setTimeout(240_000);
  // a new HV: rules not accepted, today's box not seen
  const { page } = await storeWalkHv(browser, { viewport: PHONE }, false);
  await api(page, 'POST', '/api/dev/missions', { boxSeen: false });
  await chooseToStore(page);
  await waitMapShown(page);
  // 2. the rules box
  await expect(page.getByRole('dialog', { name: RULES })).toBeVisible({ timeout: 15_000 });
  await holdsStill(page, 5000, 'rules box');
  await evidence(page, 'TC-119', 'rules');
  // 3. "Tôi đã hiểu" → the daily box only after the rules box closed
  const fromRules = await recorderNow(page);
  await page.getByRole('button', { name: 'Tôi đã hiểu' }).click();
  await expect(page.getByRole('dialog', { name: DAILY })).toBeVisible({ timeout: 15_000 });
  const both = (await recorded(page)).filter((s) => s.dialogs.some((d) => d.includes(RULES)) && s.dialogs.some((d) => d.includes(DAILY)));
  expect(both.length, 'never both boxes at once').toBe(0);
  const all = await recorded(page);
  console.log('[TC-119] dialogs seen', JSON.stringify([...new Set(all.flatMap((s) => s.dialogs))]));
  const lastRules = Math.max(...all.filter((s) => s.dialogs.some((d) => d.includes(RULES))).map((s) => s.t));
  const firstDaily = Math.min(...all.filter((s) => s.dialogs.some((d) => d.includes(DAILY))).map((s) => s.t));
  console.log(`[TC-119] rules box last seen t=${lastRules}, daily box first seen t=${firstDaily} (clicked at ${fromRules})`);
  expect(Number.isFinite(firstDaily) && Number.isFinite(lastRules), 'both boxes recorded').toBe(true);
  expect(firstDaily, 'the daily box only after the rules box closed').toBeGreaterThan(lastRules);
  await holdsStill(page, 3000, 'daily box');
  await evidence(page, 'TC-119', 'daily');
  // 4. "Để sau" → the walk starts at once
  await startsAfter(page, 'Để sau', 'step 4');
  await evidence(page, 'TC-119', 'walking');

  // 5. another new HV: rules accepted, only the daily box not seen yet
  const b = await storeWalkHv(browser, { viewport: PHONE }, false);
  await api(b.page, 'POST', '/api/city/rules');
  await api(b.page, 'POST', '/api/dev/missions', { boxSeen: false });
  await chooseToStore(b.page);
  await waitMapShown(b.page);
  await expect(b.page.getByRole('dialog', { name: DAILY })).toBeVisible({ timeout: 15_000 });
  expect((await recorded(b.page)).some((s) => s.dialogs.some((d) => d.includes(RULES))), 'step 5: no rules box').toBe(false);
  await holdsStill(b.page, 3000, 'step 5 daily box');
  await startsAfter(b.page, 'Để sau', 'step 5');
  await evidence(b.page, 'TC-119', 'step5');
});
