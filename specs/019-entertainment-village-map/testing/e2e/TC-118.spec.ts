/* eslint-disable @typescript-eslint/no-explicit-any */
// V26-105 (2026-12-09): opened by "Đến Cửa hàng", S26 walks the chibi to the "Cửa hàng" door by itself, as the "Chỉ đường" row does.
import { expect, test } from '@playwright/test';
import {
  HD, PHONE, chooseToStore, closeExtra, closeOpened, evidence, guideTo, near, recorded, storeWalkHv, track, village, waitMapShown,
} from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

/** The walk's samples: from the first frame after the loading screen until the chibi stops after walking. */
function walkOf(rec: any[]) {
  const onMap = rec.filter((s) => s.url === '/giai-tri' && !s.loading && s.v && /^(3d|still)$/.test(s.v.scene));
  const lastWalk = onMap.map((s) => !!s.v.player?.walking).lastIndexOf(true);
  return { onMap, walk: onMap.slice(0, lastWalk + 2) };
}

for (const vp of [PHONE, HD]) {
  const tag = `${vp.width}x${vp.height}`;
  test(`[019:AC-17.2] TC-118 the chibi walks to the "Cửa hàng" door by itself — goal, highlight, follow, menu closed (${tag})`, async ({ browser }) => {
    test.setTimeout(240_000);
    const { page } = await storeWalkHv(browser, { viewport: vp });
    await chooseToStore(page);
    await waitMapShown(page);
    // until the chibi has walked and stopped
    await expect.poll(async () => { const r = await recorded(page); const { onMap } = walkOf(r); const i = onMap.findIndex((s) => s.v.player?.walking); return i >= 0 && onMap.slice(i).some((s) => !s.v.player.walking); }, { timeout: 90_000, intervals: [500] }).toBe(true);
    const rec = await recorded(page);
    const { onMap, walk } = walkOf(rec);
    const door = onMap[0]!.v.door as number[];
    const walking = walk.filter((s) => s.v.player.walking);
    console.log(`[TC-118] ${tag}: ${walk.length} samples, ${walking.length} walking; door ${door.slice(0, 2)}; goals ${JSON.stringify([...new Set(walk.map((s) => JSON.stringify(s.v.goal)))])}; highlights ${[...new Set(walking.map((s) => s.v.highlight))]}; path ${JSON.stringify(walk.find((s) => s.v.path)?.v.path)}`);
    console.log('[TC-118] samples', JSON.stringify(walk.filter((_, i) => i % 6 === 0 || i < 4).map((s) => [s.t, s.v.player.x, s.v.player.z, s.v.player.walking])));
    expect(walking.length, 'walking frames').toBeGreaterThanOrEqual(5);
    for (const s of walking) {
      expect(near(s.v.goal, door[0]!, door[1]!, 0.05), `t=${s.t}: goal = doors.store (${JSON.stringify(s.v.goal)})`).toBe(true);
      expect(s.v.highlight, `t=${s.t}: highlight`).toBe('store');
      expect(s.v.player.onWalk, `t=${s.t}: on the walkable surface`).toBe(true);
      expect(s.v.follow, `t=${s.t}: the view follows`).toBe(true);
      if (s.v.path) expect(s.v.path.length, `t=${s.t}: path`).toBeLessThanOrEqual(1.2 * s.v.path.grid + 0.01);
    }
    // no action needed and the "Chỉ đường" menu never opened
    expect(onMap.filter((s) => s.guideExpanded !== 'false').map((s) => s.t), 'aria-expanded="false" all along').toEqual([]);
    await expect(page.locator('#village-guide-menu')).toBeHidden();
    // the walk starts from the spawn: the last state before the first walking one ([data-village] is written every ~150 ms)
    const i0 = walk.findIndex((s) => s.v.player.walking);
    expect(i0, 'a frame before the walk').toBeGreaterThan(0);
    const before = walk[i0 - 1]!;
    expect(near(before.v.player, before.v.spawn.x, before.v.spawn.z, 0.05), `the walk starts at the spawn ${JSON.stringify(before.v.player)}`).toBe(true);
    const end = (await village(page)).player;
    expect(near(end, door[0]!, door[1]!, 0.3), `stopped at the door ${JSON.stringify(end)}`).toBe(true);
    await evidence(page, 'TC-118', tag);

    if (vp === HD) {
      // 3. compare with "Chỉ đường" → "Cửa hàng" from the spawn (TC-085): a reload puts the chibi back at the spawn (AC-18.4)
      const auto = { goal: walking[0]!.v.goal, path: walk.find((s) => s.v.path)?.v.path, end };
      await page.reload();
      await waitMapShown(page);
      await page.waitForTimeout(1500);
      const v0 = await village(page);
      expect(near(v0.player, v0.spawn.x, v0.spawn.z, 0.05), 'after reload at the spawn').toBe(true);
      await guideTo(page, 'Cửa hàng');
      await page.mouse.move(1, 1);
      const t = await track(page);
      const g = t.find((s: any) => s.goal)?.goal;
      const p = t.find((s: any) => s.path)?.path;
      const e = (await village(page)).player;
      console.log(`[TC-118] menu walk: goal ${JSON.stringify(g)} path ${JSON.stringify(p)} end ${JSON.stringify(e)}; auto ${JSON.stringify(auto)}`);
      expect(g, 'same goal as the "Cửa hàng" row').toEqual(auto.goal);
      expect(Math.abs(p.length - auto.path.length), 'same path length').toBeLessThan(0.05 * p.length + 0.01);
      expect(near(e, auto.end.x, auto.end.z, 0.1), 'same arrival point').toBe(true);
    }
  });
}
