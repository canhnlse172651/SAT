/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Page, expect, test } from '@playwright/test';
import {
  HD, MAP_CANVAS, PHONE, bringIntoView, clickAt, clientEvents, closeExtra, closeOpened, error3d, evidence, guideButton, label, loseContext, newHv,
  openMap, restoreContext, setBalance, village,
} from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

/** Loses the map context, restores it after `ms`, samples every 100 ms until 3 s after the restore. */
async function loseAndRestore(page: Page, ms: number) {
  await loseContext(page, MAP_CANVAS);
  const t0 = Date.now();
  const s: any[] = [];
  let restored = -1;
  while (Date.now() - t0 < ms + 3000) {
    if (restored < 0 && Date.now() - t0 >= ms) {
      await restoreContext(page);
      restored = Date.now() - t0;
    }
    const st = await page.evaluate(() => ({
      err: !!document.querySelector('[data-scene3d="error"]'),
      load: !!document.querySelector('.village-loading'),
      restore: !!document.querySelector('.village-soon--restore'),
      role: document.querySelector('.village-soon--restore')?.getAttribute('role') ?? null,
    }));
    const v = await village(page).catch(() => null);
    s.push({ t: Date.now() - t0, ...st, scene: v?.scene, walking: v?.player?.walking, x: v?.player?.x, z: v?.player?.z, fps: v?.fps });
    await page.waitForTimeout(100);
  }
  return { s, restored };
}

for (const vp of [PHONE, HD]) {
  const tag = `${vp.width}x${vp.height}`;
  test(`[019:AC-11.10] TC-109 the map context comes back within 3 s: the scene carries on with its state (${tag})`, async ({ browser }) => {
    test.setTimeout(240_000);
    const { page } = await newHv(browser, { viewport: vp });
    await setBalance(page, 500);
    await openMap(page);
    // "Kênh chung" folded (wide windows show it open)
    const fold = page.getByRole('button', { name: 'Thu gọn' });
    if (await fold.isVisible().catch(() => false)) await clickAt(page, fold);
    const events = clientEvents(page);
    // 1. "Sân bay" name → walks (≈ 14 s); "Phóng to" once; "Chỉ đường" open
    await bringIntoView(page, 'airport');
    await clickAt(page, label(page, 'airport'));
    await expect.poll(async () => (await village(page)).pending, { timeout: 5000 }).toBe('airport');
    await clickAt(page, page.getByRole('button', { name: 'Phóng to' }));
    await page.waitForTimeout(300);
    await clickAt(page, guideButton(page));
    await expect(page.locator('#village-guide-menu')).toBeVisible();
    const before = await village(page);
    console.log(`[TC-109] ${tag} before`, JSON.stringify({ player: before.player, goal: before.goal, pending: before.pending, follow: before.follow, zoom: before.zoom }));
    // 2 – 3. lose, restore after 1,5 s
    const a = await loseAndRestore(page, 1500);
    await evidence(page, 'TC-109', `${tag}-1500`);
    const after = await village(page);
    console.log(`[TC-109] ${tag} 1,5 s samples`, a.s.map((x) => `${x.t}:${x.err ? 'E' : ''}${x.load ? 'L' : ''}${x.restore ? 'R' : ''}${x.scene ?? '?'}`).join(' '));
    expect(a.s.some((x) => x.err), 'no error screen').toBe(false);
    expect(a.s.some((x) => x.load), 'no loading screen').toBe(false);
    const rs = a.s.filter((x) => x.restore);
    expect(rs.length, '"Đang tải lại hình…" shown').toBeGreaterThan(0);
    expect(rs[0].t, 'from ≈ 1 s').toBeGreaterThanOrEqual(850);
    expect(rs[0].role).toBe('status');
    const lastR = rs.at(-1).t;
    expect(lastR, 'gone once the context is back').toBeLessThanOrEqual(a.restored + 600);
    expect(after.goal).toEqual(before.goal);
    expect(after.pending).toBe('airport');
    expect(after.follow).toBe(before.follow);
    expect(after.zoom).toBeCloseTo(before.zoom, 3);
    expect(Math.hypot(after.player.x - after.spawn.x, after.player.z - after.spawn.z), 'not back at the start').toBeGreaterThan(1);
    expect(Math.hypot(after.player.x - before.goal.x, after.player.z - before.goal.z), 'closer to the goal than before').toBeLessThan(Math.hypot(before.player.x - before.goal.x, before.player.z - before.goal.z));
    await expect(page.locator('#village-guide-menu')).toBeVisible();
    await expect(page.locator('.village-bar__balance')).toHaveText('500 xu');
    // 4. restore after 0,5 s: never the "Đang tải lại hình…" line
    const b = await loseAndRestore(page, 500);
    console.log(`[TC-109] ${tag} 0,5 s samples`, b.s.map((x) => `${x.t}:${x.err ? 'E' : ''}${x.restore ? 'R' : ''}${x.scene ?? '?'}`).join(' '));
    expect(b.s.some((x) => x.restore || x.err || x.load)).toBe(false);
    expect((await village(page)).pending).toBe('airport');
    expect(events, '0 client events').toHaveLength(0);
    // 5. the chibi arrives and "Sân bay" acts (S31 of the topic "Sân bay")
    await expect(page).toHaveURL(/\/giai-tri\/giao-tiep\//, { timeout: 40_000 });
    await expect(error3d(page)).toHaveCount(0);
    await page.waitForTimeout(1000);
    await evidence(page, 'TC-109', `${tag}-s31`);
    console.log(`[TC-109] ${tag} opened ${page.url()}`);
  });
}
