import { expect, test } from '@playwright/test';
import { COURT, HALL, POINTS, closeOpened, enterHall, evidence, newHv, openTemple, temple, toScreen, walkTo } from './helpers';

test.afterEach(closeOpened);

for (const vp of [
  { width: 390, height: 844 },
  { width: 1280, height: 720 },
])
  test(`[024:AC-4.6] [024:NFR-9] TC-026 the camera follows the chibi (${vp.width}×${vp.height})`, async ({ browser }) => {
    test.setTimeout(150_000);
    const { page } = await newHv(browser, { viewport: vp });
    await openTemple(page);
    await page.waitForTimeout(1000);
    const host = page.locator('.temple-stage__host');
    const panel = page.locator('.temple-panel');
    // the chibi (feet and head) lies inside the part of the stage the bottom panel does not cover
    const check = async (tag: string) => {
      await page.waitForTimeout(900);
      const h = (await host.boundingBox())!;
      const pb = (await panel.boundingBox())!;
      const st = await temple(page);
      const feet = await toScreen(page, st.you!);
      const head = await toScreen(page, st.you!, 2.32 * 0.72);
      const bottom = Math.min(h.y + h.height, pb.y);
      expect(feet.x, `${tag} x`).toBeGreaterThanOrEqual(h.x + 8);
      expect(feet.x, `${tag} x`).toBeLessThanOrEqual(h.x + h.width - 8);
      expect(head.y, `${tag} head`).toBeGreaterThanOrEqual(h.y);
      expect(feet.y, `${tag} feet`).toBeLessThanOrEqual(bottom);
      if (vp.width >= 1024) {
        // the whole area: its four floor corners are on the stage
        const box = st.area === 'hall' ? HALL : COURT;
        for (const c of [
          { x: box.x0, z: box.z0 },
          { x: box.x1, z: box.z1 },
          { x: box.x0, z: box.z1 },
          { x: box.x1, z: box.z0 },
        ]) {
          const q = await toScreen(page, c);
          expect(q.x).toBeGreaterThanOrEqual(h.x - 1);
          expect(q.x).toBeLessThanOrEqual(h.x + h.width + 1);
          expect(q.y).toBeGreaterThanOrEqual(h.y - 1);
          expect(q.y).toBeLessThanOrEqual(h.y + h.height + 1);
        }
      } else expect((await toScreen(page, { x: 0, z: 0 })).scale).toBeGreaterThanOrEqual(40);
    };
    // 1. Đi khắp sân (taps only, never a drag), vào chánh điện
    await check('gate');
    for (const p of [{ x: -6, z: 5.5 }, { x: 6, z: 5.5 }, { x: 5.5, z: -2.6 }, { x: -5.5, z: -2.4 }, { x: 0, z: -2.2 }]) {
      await walkTo(page, p);
      await check(`court ${p.x},${p.z}`);
    }
    await evidence(page, 'TC-026', `${vp.width}-court`);
    await enterHall(page);
    await check('hall door');
    for (const p of [{ x: POINTS.hallIn.x - 7.5, z: 5.5 }, { x: POINTS.hallIn.x + 7.5, z: -2.5 }, { x: POINTS.hallIn.x - 7.5, z: -2.5 }]) {
      await walkTo(page, p);
      await check(`hall ${p.x},${p.z}`);
    }
    await evidence(page, 'TC-026', `${vp.width}-hall`);
    // no horizontal scroll
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(sw).toBeLessThanOrEqual(vp.width);
  });
