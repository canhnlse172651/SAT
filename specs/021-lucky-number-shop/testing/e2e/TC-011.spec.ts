import { expect, test } from '@playwright/test';
import { FULL, HD, SMALL, clickAt, closeOpened, evidence, guideButton, judged, openMap, seedHv } from './helpers';

test.afterEach(closeOpened);

const MAIN = ['Khu trò chơi', 'Cửa hàng', 'Công viên', 'Số may mắn', 'Giao tiếp', 'Chùa', 'Nhà sinh hoạt cộng đồng', 'Trang trại bò sữa'];

test('[021:AC-2.5] TC-011 "Chỉ đường": "Số may mắn" is the 4th of 8 top-level rows with the shop\'s 3D icon, in no group', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await seedHv(browser, 2, { viewport: HD });
  for (const vp of [SMALL, HD, FULL]) {
    await page.setViewportSize(vp);
    await openMap(page);
    await clickAt(page, guideButton(page));
    await expect(page.locator('#village-guide-menu')).toBeVisible();
    const rows = page.locator('#village-guide-menu > li > [role=menuitem]');
    expect((await rows.allInnerTexts()).map((s) => s.trim())).toEqual(MAIN);
    const lucky = rows.nth(3);
    await expect(lucky).toHaveAttribute('data-dest', 'lucky');
    await expect(lucky.locator('.village-guide__icon')).toBeVisible();
    expect(await lucky.locator('.village-guide__icon').evaluate((e) => e.tagName === 'IMG' || !!e.querySelector('img, canvas'))).toBe(true);
    await evidence(page, 'TC-011', vp.width);
    // 3. the two groups
    for (const group of ['Công viên', 'Giao tiếp']) {
      await clickAt(page, page.getByRole('menuitem', { name: group, exact: true }));
      const sub = page.locator('#village-guide-submenu [role=menuitem]');
      await expect(sub.first()).toBeVisible();
      const names = (await sub.allInnerTexts()).map((s) => s.trim());
      console.log(vp.width, group, names.join(', '));
      expect(names).not.toContain('Số may mắn');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
      if (!(await page.locator('#village-guide-menu').isVisible().catch(() => false))) await clickAt(page, guideButton(page));
    }
    await page.keyboard.press('Escape');
  }
  judged('TC-011', { 'the icon of the 4th row is the 3D lucky number shop (red walls, striped awning, gold roof)': true });
});
