/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, PHONE, closeOpened, evidence, mapBox, openMap3d, seedHv, toPlaza, village, zoomTo } from './helpers';

test.afterEach(closeOpened);

for (const vp of [PHONE, DESKTOP]) {
  test(`[022:AC-23.7] TC-162 ${vp.width}×${vp.height}: pan to the south forest edge, zoom 0 % shows the whole map, the camera follows to "Sân bay", reload at 50 %`, async ({ browser }) => {
    test.setTimeout(300_000);
    const { page } = await seedHv(browser, 2, { viewport: vp });
    await openMap3d(page);
    await toPlaza(page);
    // 1. drag north-up (the map moves up = the view goes south) until it stops
    const box = await mapBox(page);
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    let last = -Infinity;
    for (let i = 0; i < 40; i++) {
      await page.mouse.move(cx, cy + 150);
      await page.mouse.down();
      for (let k = 1; k <= 6; k++) await page.mouse.move(cx, cy + 150 - k * 50);
      await page.mouse.up();
      await page.waitForTimeout(150);
      const t = (await village(page)).target[1];
      if (Math.abs(t - last) < 0.05) break;
      last = t;
    }
    const v1 = await village(page);
    console.log('[TC-162]', vp.width, 'target', JSON.stringify(v1.target), 'map', JSON.stringify(v1.map));
    expect(v1.target[1]).toBeLessThanOrEqual(v1.map[3] + 0.01);
    expect(v1.target[1], 'the south forest edge reaches the middle').toBeGreaterThan(v1.map[3] - 1.5);
    await evidence(page, 'TC-162', `${vp.width}-south`);
    // 2. zoom 0 %: the whole enlarged map in the window
    await zoomTo(page, 0);
    await page.waitForTimeout(800);
    const v2 = await village(page);
    expect(v2.zoom).toBeLessThanOrEqual(0.01);
    const corners = [[v2.map[0], v2.map[2]], [v2.map[1], v2.map[2]], [v2.map[0], v2.map[3]], [v2.map[1], v2.map[3]]];
    const { groundPx } = await import('./helpers');
    for (const [x, z] of corners) {
      const [sx, sy] = groundPx(v2, x!, z!);
      expect(sx >= -2 && sy >= -2 && sx <= box.width + 2 && sy <= box.height + 2, `map corner ${x},${z} in the window (${Math.round(sx)},${Math.round(sy)})`).toBe(true);
    }
    await evidence(page, 'TC-162', `${vp.width}-zoom0`);
    // 3. "Chỉ đường" → "Giao tiếp" → "Sân bay": the camera follows
    await zoomTo(page, 0.5);
    await page.getByRole('button', { name: 'Về nhân vật' }).click();
    await page.getByRole('button', { name: 'Chỉ đường', exact: true }).click();
    await page.getByRole('menu', { name: 'Chỉ đường' }).getByRole('menuitem', { name: 'Giao tiếp' }).click();
    await page.getByRole('menu', { name: 'Giao tiếp' }).getByRole('menuitem', { name: 'Sân bay' }).click();
    let maxOff = 0;
    let samples = 0;
    for (let i = 0; i < 300; i++) {
      const v = await village(page);
      if (v.player.walking) {
        samples++;
        const sx = v.player.sx;
        const sy = v.player.sy;
        const inside = sx >= 0 && sy >= 0 && sx <= box.width && sy <= box.height;
        if (!inside) maxOff++;
      } else if (samples > 5) break;
      await page.waitForTimeout(100);
    }
    console.log('[TC-162] follow samples', samples, 'chibi off screen', maxOff);
    expect(samples).toBeGreaterThan(10);
    expect(maxOff, 'the chibi stays in view (the camera follows)').toBe(0);
    await evidence(page, 'TC-162', `${vp.width}-follow`);
    // 4. reload: 50 %, the chibi centred
    await page.reload();
    await openMap3d(page);
    await page.waitForTimeout(800);
    const v4 = await village(page);
    expect(v4.zoom).toBeCloseTo(0.5, 1);
    expect(Math.hypot(v4.target[0] - v4.player.x, v4.target[1] - v4.player.z)).toBeLessThan(1);
  });
}
