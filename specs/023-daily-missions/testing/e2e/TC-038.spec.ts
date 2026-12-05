import { expect, test } from '@playwright/test';
import { DESKTOP, PHONE, type HvOptions, alphaOf, closeOpened, evidence, newHv, openMap, openPanel } from './helpers';

test.afterEach(closeOpened);

const runs: { name: string; o: HvOptions; opaque: boolean }[] = [
  { name: '3d-1280', o: { viewport: DESKTOP }, opaque: false },
  { name: '3d-390', o: { viewport: PHONE }, opaque: false },
  { name: '3d-640x360', o: { viewport: { width: 640, height: 360 } }, opaque: false },
  { name: '2d-1280', o: { viewport: DESKTOP, noWebGL: true }, opaque: true },
  { name: 'rt-1280', o: { viewport: DESKTOP, media: { reducedTransparency: true, contrastMore: true } }, opaque: true },
];

for (const r of runs) {
  test(`[023:AC-7.1] TC-038 panel frame: dark smoky 0,65 – 0,75 + blur 2 – 6 px over the 3D map, opaque in 2D / reduced transparency; size rules (${r.name})`, async ({ browser }) => {
    test.setTimeout(120_000);
    const { page } = await newHv(browser, r.o);
    await openMap(page);
    const panel = await openPanel(page);
    const s = await panel.evaluate((e) => {
      const c = getComputedStyle(e);
      const b = e.getBoundingClientRect();
      return { bg: c.backgroundColor, blur: c.backdropFilter, w: b.width, h: b.height, x: b.x, y: b.y, scrollH: e.scrollHeight, clientH: e.clientHeight, overflowY: c.overflowY };
    });
    const vp = page.viewportSize()!;
    // the map area: the 3D map, or the whole S26 page in 2D
    const map = (await page.locator('.village-map').count()) ? (await page.locator('.village-map').first().boundingBox())! : { x: 0, y: 0, width: vp.width, height: vp.height };
    console.log(r.name, JSON.stringify(s), 'map', JSON.stringify(map));
    const a = alphaOf(s.bg);
    if (r.opaque) expect(a).toBeGreaterThanOrEqual(0.95);
    else {
      expect(a).toBeGreaterThanOrEqual(0.65);
      expect(a).toBeLessThanOrEqual(0.75);
      const px = Number(s.blur.match(/blur\(([\d.]+)px\)/)?.[1] ?? NaN);
      expect(px).toBeGreaterThanOrEqual(2);
      expect(px).toBeLessThanOrEqual(6);
    }
    if (vp.width > 430) {
      expect(s.w).toBeGreaterThanOrEqual(360);
      expect(s.w).toBeLessThanOrEqual(420);
    } else {
      expect(Math.round(s.x)).toBe(8);
      expect(Math.round(s.w)).toBe(vp.width - 16);
    }
    expect(s.y).toBeGreaterThanOrEqual(map.y + 16 - 1);
    expect(s.y + s.h).toBeLessThanOrEqual(map.y + map.height - 16 + 1);
    if (vp.height === 360) {
      expect(s.scrollH).toBeGreaterThan(s.clientH);
      expect(['auto', 'scroll']).toContain(s.overflowY);
    }
    await evidence(page, 'TC-038', r.name);
  });
}
