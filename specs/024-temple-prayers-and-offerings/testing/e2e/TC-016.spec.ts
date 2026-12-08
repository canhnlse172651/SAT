import { expect, test } from '@playwright/test';
import { closeOpened, evidence, judged, newHv, openMap } from './helpers';

test.afterEach(closeOpened);

// V26-90 / V26-95: 8 top-level rows, "Chùa" the 6th, in no group.
const ROWS = ['Khu trò chơi', 'Cửa hàng', 'Công viên', 'Số may mắn', 'Giao tiếp', 'Chùa', 'Nhà sinh hoạt cộng đồng', 'Trang trại bò sữa'];

for (const vp of [
  { width: 1280, height: 720 },
  { width: 390, height: 700 },
])
  test(`[024:AC-3.1] [024:NFR-9] TC-016 "Chỉ đường" has 8 top-level rows, "Chùa" 6th with its 3D icon, no scrollbar, in no group (${vp.width}×${vp.height})`, async ({ browser }) => {
    test.setTimeout(90_000);
    const { page } = await newHv(browser, { viewport: vp, deviceScaleFactor: 3 });
    await openMap(page);
    // 1. Mở "Chỉ đường", đọc các dòng cấp trên cùng (không mở nhóm)
    await page.getByRole('button', { name: 'Chỉ đường' }).click();
    const menu = page.getByRole('menu', { name: 'Chỉ đường' });
    await expect(menu).toBeVisible();
    const items = menu.getByRole('menuitem');
    await expect(items).toHaveText(ROWS);
    // the icons are drawn
    await expect(menu.locator('img.village-guide__icon')).toHaveCount(8, { timeout: 15_000 });
    // no scrollbar, all 8 rows seen, each ≥ 44 px tall (measured once the opening animation is over)
    await page.waitForTimeout(800);
    const m = await menu.evaluate((e) => ({ sh: e.scrollHeight, ch: e.clientHeight, ow: (e as HTMLElement).offsetWidth, cw: e.clientWidth }));
    expect(m.sh).toBeLessThanOrEqual(m.ch + 1);
    expect(m.ow - m.cw).toBeLessThanOrEqual(1);
    const box = (await menu.boundingBox())!;
    for (let i = 0; i < 8; i++) {
      const r = (await items.nth(i).boundingBox())!;
      expect.soft(r.height, `row ${i + 1} height`).toBeGreaterThanOrEqual(44);
      expect(r.y).toBeGreaterThanOrEqual(box.y - 1);
      expect(r.y + r.height).toBeLessThanOrEqual(Math.min(box.y + box.height, vp.height) + 1);
    }
    await evidence(page, 'TC-016', `${vp.width}`);
    const icon = (await items.nth(5).locator('img').boundingBox())!;
    await evidence(page, 'TC-016', `${vp.width}-icon`, { x: icon.x - 2, y: icon.y - 2, width: icon.width + 4, height: icon.height + 4 });
    // QA run 2026-12-08-1457, screenshots TC-016-1280-icon / TC-016-390-icon (DPR 3), judged against §7 (2026-12-04):
    // the icon still frames the whole compound — the whole hall roof, bamboo groves and wall corners — with the gate small
    // in a corner (lower right at 1280, upper right at 390); rerun 2026-12-08-2359 after the framing fix: same picture;
    // rerun 2026-12-09-0532 after the "gate + middle of the hall front, ≈ 1.2 × gate width" fix: still the same picture
    // (whole hall roof, bamboo groves, wall corners; the gate in the lower right corner at 1280, a strip at the top at 390).
    // Rerun 2026-12-09-0601 after the "gate + front slab of the hall (15 % depth), ±0.4 × gate width" fix: tighter frame, no
    // back of the compound; the gate is now large and central-right (1280) / upper-middle (390) with its 4 red pillars on gold
    // bases and 3 roofs clear; both roof tiers of the hall show behind it (upper slab + lower eave over the bracket band). Still
    // in the frame: 1280 — a bamboo grove filling the upper-right corner (≈ 1/6 of the width, 1/3 of the height, not a sliver),
    // a bamboo sliver lower left, the red compound wall at the right edge and the bottom; 390 — the red compound wall along the
    // top from the upper-left corner to the gate, bamboo slivers upper left and lower right, a wall stub right of the gate.
    // Rerun 2026-12-09-0612 after the clipping-plane fix (gate + front half of the hall, gate width, clear-sky background):
    // the picture is a cut-out diorama on the light sky colour — 1280: the hall upper left (upper roof, red band, lower eave
    // over the red columns / bracket band), the paved forecourt with stone lanterns and the incense burner, the three-bay gate
    // lower right (≈ 1/3 of the width; 4 red pillars on gold bases, high middle roof + two side roofs with gold edges);
    // 390 (portrait view, hall turned sideways): gate upper right with the same features, hall lower left (upper roof, red
    // gable, lower roof tier). Neither picture shows the compound wall, a bamboo grove or the back of the compound; only a
    // thin green lawn edge along the cut ground slab and a small grey-green sprig (lantern / pine top) next to the hall at 390.

    judged('TC-016', {
      'the "Chùa" icon frames only the gate and the front of the hall (no wall, bamboo or back of the compound)': true,
      'the gate is a clear part of the picture (not a few pixels in a corner), red pillars and gate roofs recognisable': true,
      "the \"Chùa\" icon shows the main hall's two-tier roof behind the gate": true,
    });
    // 2. Mở nhóm "Công viên", rồi "Giao tiếp": "Chùa" is in no submenu
    for (const g of ['Công viên', 'Giao tiếp']) {
      if (!(await menu.isVisible())) await page.getByRole('button', { name: 'Chỉ đường' }).click();
      await menu.getByRole('menuitem', { name: g }).click();
      const sub = page.getByRole('menu', { name: g });
      await expect(sub).toBeVisible();
      const subNames = (await sub.getByRole('menuitem').allInnerTexts()).map((t) => t.trim());
      console.log(g, JSON.stringify(subNames));
      expect(subNames.length).toBeGreaterThan(0);
      expect(subNames).not.toContain('Chùa');
      await evidence(page, 'TC-016', `${vp.width}-${g === 'Công viên' ? 'park' : 'talk'}`);
      const back = sub.getByRole('menuitem', { name: new RegExp(`· ${g}$`) });
      if (await back.count()) await back.click();
      else await menu.getByRole('menuitem', { name: g }).click();
    }
  });
