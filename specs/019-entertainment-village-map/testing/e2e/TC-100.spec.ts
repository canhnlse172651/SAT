/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Page, expect, test } from '@playwright/test';
import { ITEM_PLANS } from '../../../../packages/shared/src/city';
import { HD, bodyPoint, bringIntoView, clickAt, closeExtra, closeOpened, evidence, guideTo, label, newHv, openMap, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const towards = (v: any, id: keyof typeof ITEM_PLANS) => {
  const p = ITEM_PLANS[id];
  const want = Math.atan2(p.x - v.player.x, p.z - v.player.z);
  return Math.abs((((v.player.facing - want) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI);
};

/** Starts a walk to `id`'s door with `start`, samples until it stops + 3 s, checks AC-4.8. */
async function sceneryWalk(page: Page, id: 'community' | 'farm', start: () => Promise<void>, what: string, reduced = false) {
  await start();
  const s: any[] = [];
  const t0 = Date.now();
  let started = false;
  while (Date.now() - t0 < 90_000) {
    const v = await village(page);
    s.push(v);
    if (v.player.walking || v.goal) started = true;
    if ((started || reduced) && !v.player.walking && v.goal === null && Date.now() - t0 > 600) break;
    await page.waitForTimeout(100);
  }
  await page.waitForTimeout(3000);
  const d = s[0].doors[id] as number[];
  const goals = s.filter((v) => v.goal);
  if (!reduced) {
    expect(goals.length, `${what}: a target marker`).toBeGreaterThan(0);
    for (const v of goals) expect(Math.hypot(v.goal.x - d[0]!, v.goal.z - d[1]!), `${what}: goal = doors.${id}`).toBeLessThan(0.05);
    const walking = s.filter((v) => v.player.walking);
    expect(walking.length, `${what}: walked`).toBeGreaterThan(2);
    for (const v of walking) expect(v.highlight, `${what}: highlighted while walking`).toBe(id);
  } else expect(s.some((v) => v.player.walking), `${what}: no walking frame`).toBe(false);
  const v = await village(page);
  expect(Math.hypot(v.player.x - d[0]!, v.player.z - d[1]!), `${what}: at the door`).toBeLessThan(0.35);
  expect(towards(v, id), `${what}: facing the door`).toBeLessThan(0.35);
  await expect(page).toHaveURL(/\/giai-tri$/);
  await expect(page.locator('.village-loading')).toHaveCount(0);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByText('Trò chơi này sắp ra mắt. Hãy quay lại sau.')).toHaveCount(0);
  await expect(page.getByRole('alert')).toHaveCount(0);
}

test('[019:AC-4.8] TC-100 "Nhà sinh hoạt cộng đồng" and "Trang trại bò sữa" are scenery: walk to the door, open nothing', async ({ browser }) => {
  test.setTimeout(400000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  // 1. the community house's body
  await bringIntoView(page, 'community');
  const [cx, cy] = await bodyPoint(page, 'community');
  await sceneryWalk(page, 'community', () => page.mouse.click(cx, cy), '1 community body');
  await evidence(page, 'TC-100', 'community');
  // 2. the dairy farm's floating name
  await bringIntoView(page, 'farm');
  await sceneryWalk(page, 'farm', () => clickAt(page, label(page, 'farm')), '2 farm name');
  await evidence(page, 'TC-100', 'farm');
  // 3. the keyboard list: Enter on "Nhà sinh hoạt cộng đồng"
  await label(page, 'community').focus();
  await expect(label(page, 'community')).toBeFocused();
  await sceneryWalk(page, 'community', () => page.keyboard.press('Enter'), '3 community Enter');
  // 4. "Chỉ đường" → "Trang trại bò sữa"
  await sceneryWalk(page, 'farm', () => guideTo(page, 'Trang trại bò sữa'), '4 farm guide');
});

test('[019:AC-4.8] TC-100 reduced motion: at the community house door at once, nothing opens', async ({ browser }) => {
  test.setTimeout(200000);
  const { page } = await newHv(browser, { viewport: HD, reducedMotion: true });
  await openMap(page);
  await bringIntoView(page, 'community');
  const [cx, cy] = await bodyPoint(page, 'community');
  await sceneryWalk(page, 'community', () => page.mouse.click(cx, cy), '5 reduced', true);
});
