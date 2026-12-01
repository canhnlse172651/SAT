import { expect, test } from '@playwright/test';
import { POINTS, closeOpened, evidence, judged, near, newHv, openTemple, temple, toScreen } from './helpers';

test.afterEach(closeOpened);

for (const vp of [
  { width: 360, height: 640 },
  { width: 1280, height: 720 },
])
  test(`[024:AC-4.1] [024:NFR-11] TC-020 "Sân chùa" in 3D with every feature of its table, the HV's chibi just inside the gate (${vp.width}×${vp.height})`, async ({ browser }) => {
    test.setTimeout(90_000);
    const { page } = await newHv(browser, { viewport: vp, deviceScaleFactor: 3 });
    // 1. Mở S32
    await openTemple(page);
    await page.waitForTimeout(2000);
    const st = await temple(page);
    expect(st.view).toBe('3d');
    expect(st.area).toBe('court');
    expect(st.you?.pose).toBe('stand');
    expect(near(st.you, POINTS.gate, 0.05)).toBe(true);
    // 2. Chụp ảnh
    await evidence(page, 'TC-020', `${vp.width}`);
    const host = (await page.locator('.temple-stage__host').boundingBox())!;
    const me = await toScreen(page, POINTS.gate);
    const clip = (cx: number, cy: number, w: number, h: number) => ({
      x: Math.max(host.x, cx - w / 2),
      y: Math.max(host.y, cy - h / 2),
      width: Math.min(w, host.x + host.width - Math.max(host.x, cx - w / 2)),
      height: Math.min(h, host.y + host.height - Math.max(host.y, cy - h / 2)),
    });
    await evidence(page, 'TC-020', `${vp.width}-gate`, clip(me.x, me.y, Math.min(360, host.width), 200));
    const hall = await toScreen(page, { x: 0, z: -4.5 }, 2);
    await evidence(page, 'TC-020', `${vp.width}-hall`, clip(hall.x, hall.y, Math.min(560, host.width), 260));
    // QA run 2026-12-01-0429, screenshots TC-020-360*, TC-020-1280* (DPR 3)
    judged('TC-020', {
      'paifang seen from inside: 4 red pillars, middle roof higher than the side roofs, gold eave tips, gold-framed plaque': true,
      'wide paved court, bronze censer with incense in the middle, ≥ 1 bamboo grove (≥ 8 culms with leaves) on each side, ≥ 4 stone lanterns': true,
      'hall facade: two-step grey podium, red railing, double stair with white balustrades, two-tier grey roof, red columns, round red door': true,
      'hall facade: red gable with gold relief, grey brick walls with round windows, plaque 大雄宝殿 over the door': false,
      'no bell / drum tower, no pine / cypress inside the court': true,
      "the HV's chibi just inside the gate, facing the hall, not hidden by the gate": false,
    });
  });
