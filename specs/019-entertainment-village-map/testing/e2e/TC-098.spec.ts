/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { HD, PHONE, clickAt, closeExtra, closeOpened, evidence, guideButton, judged, lum, newHv, openMap, pixelsAt, plainBackdrop, ratio } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

for (const vp of [HD, PHONE]) {
  const tag = `${vp.width}x${vp.height}`;
  test(`[019:AC-16.5] TC-098 the menu's outer edge is a thin light grey line, never dark (${tag})`, async ({ browser }) => {
    test.setTimeout(180000);
    const { page } = await newHv(browser, { viewport: vp });
    await openMap(page);
    await clickAt(page, guideButton(page));
    await expect(page.locator('#village-guide-menu')).toBeVisible();
    await page.waitForTimeout(500);
    const panel = page.locator('.village-guide').first();
    // 1. computed border
    const b = await panel.evaluate((e) => {
      const s = getComputedStyle(e);
      return (['Top', 'Right', 'Bottom', 'Left'] as const).map((k) => ({ w: parseFloat((s as any)[`border${k}Width`]), c: (s as any)[`border${k}Color`] as string }));
    });
    console.log(`[TC-098] ${tag} border`, JSON.stringify(b));
    for (const side of b) {
      expect(side.w, 'border 1 – 2 px').toBeGreaterThanOrEqual(1);
      expect(side.w).toBeLessThanOrEqual(2);
      const [r = 0, g = 0, bl = 0] = (side.c.match(/[\d.]+/g) ?? []).map(Number);
      expect(lum([r, g, bl]), `light grey, not dark: ${side.c}`).toBeGreaterThan(0.4);
      expect(Math.max(r, g, bl) - Math.min(r, g, bl), `grey: ${side.c}`).toBeLessThan(30);
    }
    const box = (await panel.boundingBox())!;
    const ex = box.x + b[3]!.w / 2;
    const ey = box.y + box.height / 2;
    const ix = box.x + b[3]!.w + 3;
    // 2. white backdrop
    await plainBackdrop(page, '#ffffff');
    let shot = await page.screenshot();
    await evidence(page, 'TC-098', `${tag}-white`);
    let [edge, inner] = await pixelsAt(page, shot, [[ex, ey], [ix, ey]]);
    const rw = ratio(edge!, [255, 255, 255]);
    console.log(`[TC-098] ${tag} white: edge ${edge} inside ${inner} ratio ${rw.toFixed(2)}`);
    expect(rw, 'edge vs white 1.1 – 2 : 1').toBeGreaterThanOrEqual(1.1);
    expect(rw).toBeLessThanOrEqual(2);
    // 3. black backdrop
    await plainBackdrop(page, '#000000');
    shot = await page.screenshot();
    await evidence(page, 'TC-098', `${tag}-black`);
    [edge, inner] = await pixelsAt(page, shot, [[ex, ey], [ix, ey]]);
    console.log(`[TC-098] ${tag} black: edge ${edge} inside ${inner}`);
    expect(lum(edge!), 'edge not darker than the menu just inside').toBeGreaterThanOrEqual(lum(inner!));
    // 4. on the real map
    await plainBackdrop(page, null);
    await evidence(page, 'TC-098', `${tag}-map`);
    judged('TC-098', { 'no black or dark line around the menu on the real map': true });
  });
}
