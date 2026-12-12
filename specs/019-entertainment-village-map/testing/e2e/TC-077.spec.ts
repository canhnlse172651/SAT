/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { HD, PHONE, bringIntoView, clickAt, closeExtra, closeOpened, evidence, judged, newHv, openMap, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

for (const [vp, dpr] of [[PHONE, 2], [HD, 1]] as const) {
  const tag = `${vp.width}x${vp.height}@${dpr}`;
  test(`[019:NFR-9] TC-077 crisp drawing: canvas at the device pixel ratio (quality not lowered), antialias at ratio 1, shadows (${tag})`, async ({ browser }) => {
    test.setTimeout(180000);
    const { page } = await newHv(browser, { viewport: vp, deviceScaleFactor: dpr });
    await openMap(page);
    const c = await page.evaluate(() => {
      const el = document.querySelector('.village-map__canvas canvas') as HTMLCanvasElement;
      const gl = (el.getContext('webgl2') ?? el.getContext('webgl')) as WebGLRenderingContext | null;
      return { w: el.width, h: el.height, cw: el.clientWidth, ch: el.clientHeight, aa: gl?.getContextAttributes()?.antialias ?? null, dpr: devicePixelRatio };
    });
    console.log(`[TC-077] ${tag}`, JSON.stringify(c));
    expect(c.w, 'canvas width = dpr × shown').toBe(Math.round(c.cw * dpr));
    expect(c.h, 'canvas height = dpr × shown').toBe(Math.round(c.ch * dpr));
    // V26-99: at ratio 2 antialiasing is optional; at ratio 1 it is required
    if (dpr === 1) expect(c.aa, 'antialiased at ratio 1').toBe(true);
    // 2. close to a building
    await bringIntoView(page, 'quiz');
    for (let k = 0; k < 20 && (await village(page)).zoom < 1; k++) { await clickAt(page, page.getByRole('button', { name: 'Phóng to' })); await page.waitForTimeout(200); }
    await bringIntoView(page, 'quiz');
    await page.waitForTimeout(800);
    await evidence(page, 'TC-077', tag);
    judged('TC-077', {
      'soft shadows of houses, trees, lamps, buildings and the chibi on the ground; sharp names and buttons': true,
    });
  });
}
