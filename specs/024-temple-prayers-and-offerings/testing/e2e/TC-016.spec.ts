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
    // QA run 2026-12-03-1105, screenshots TC-016-1280-icon / TC-016-390-icon (DPR 3)
    judged('TC-016', {
      // the gate is a few pixels at the compound's corner: no three-bay paifang (4 pillars, high middle roof, two side roofs) can be made out
      'the "Chùa" icon shows the three-bay paifang gate': false,
      "the \"Chùa\" icon shows the main hall's two-tier roof": true,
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
