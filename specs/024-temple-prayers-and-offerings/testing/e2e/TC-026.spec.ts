import { expect, test } from '@playwright/test';
import { HALL, POINTS, closeOpened, evidence, inHall, newHv, openTemple, temple, toScreen, walkTo } from './helpers';

test.afterEach(closeOpened);

// V26-101 (2026-12-08): S32 is only the main hall — the walk covers the hall (no courtyard any more).
for (const vp of [
  { width: 390, height: 844 },
  { width: 1280, height: 720 },
])
  test(`[024:AC-4.6] [024:NFR-9] TC-026 the camera follows the chibi all over the hall (${vp.width}×${vp.height})`, async ({ browser }) => {
    test.setTimeout(150_000);
    const { page } = await newHv(browser, { viewport: vp });
    await openTemple(page);
    await inHall(page);
    const host = page.locator('.temple-stage__host');
    const panel = page.locator('.temple-panel');
    // the chibi (feet and head) lies inside the part of the stage the bottom panel does not cover
    const check = async (tag: string) => {
      await page.waitForTimeout(900);
      const h = (await host.boundingBox())!;
      const pb = (await panel.boundingBox())!;
      const st = await temple(page);
      expect(st.area).toBe('hall');
      const feet = await toScreen(page, st.you!);
      const head = await toScreen(page, st.you!, 2.32 * 0.72);
      const bottom = Math.min(h.y + h.height, pb.y);
      expect(feet.x, `${tag} x`).toBeGreaterThanOrEqual(h.x + 8);
      expect(feet.x, `${tag} x`).toBeLessThanOrEqual(h.x + h.width - 8);
      expect(head.y, `${tag} head`).toBeGreaterThanOrEqual(h.y);
      expect(feet.y, `${tag} feet`).toBeLessThanOrEqual(bottom);
      if (vp.width >= 1024) {
        // the whole hall: its four floor corners are on the stage
        for (const c of [
          { x: HALL.x0, z: HALL.z0 },
          { x: HALL.x1, z: HALL.z1 },
          { x: HALL.x0, z: HALL.z1 },
          { x: HALL.x1, z: HALL.z0 },
        ]) {
          const q = await toScreen(page, c);
          expect(q.x, `${tag} corner x`).toBeGreaterThanOrEqual(h.x - 1);
          expect(q.x, `${tag} corner x`).toBeLessThanOrEqual(h.x + h.width + 1);
          expect(q.y, `${tag} corner y`).toBeGreaterThanOrEqual(h.y - 1);
          expect(q.y, `${tag} corner y`).toBeLessThanOrEqual(h.y + h.height + 1);
        }
      } else expect((await toScreen(page, st.you!)).scale, `${tag} px per metre`).toBeGreaterThanOrEqual(40 - 1e-3); // 1e-3: float rounding of the projected camera matrix (39.99996 = 40)
    };
    // 1. Mở S32, đi khắp chánh điện (taps only, never a drag): ngay trong cửa, hai đầu các hàng bồ đoàn, trước bàn thờ
    await check('hall door');
    const X = POINTS.hallIn.x;
    for (const p of [
      { x: X - 7.5, z: 5.5 },
      { x: X - 7.5, z: -1.4 },
      { x: X - 5.2, z: -2.6 },
      { x: X, z: -2.4 },
      { x: X + 5.2, z: -2.6 },
      { x: X + 7.5, z: -1.4 },
      { x: X + 7.5, z: 5.5 },
      { x: X, z: 6.0 },
    ]) {
      await walkTo(page, p);
      await check(`hall ${p.x},${p.z}`);
    }
    await evidence(page, 'TC-026', `${vp.width}-hall`);
    // no horizontal scroll
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(sw).toBeLessThanOrEqual(vp.width);
  });
