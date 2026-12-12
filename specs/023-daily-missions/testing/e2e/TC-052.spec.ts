import { expect, test } from '@playwright/test';
import { PHONE, api, balanceOf, badge, clockToVn, closeOpened, evidence, missionsButton, newHv, openMap, openPanel, preset, resetClock } from './helpers';

test.afterEach(closeOpened);

for (const what of ['panel', 'box'] as const) {
  test(`[023:AC-10.4] TC-052 at 00:00 the open ${what} switches to the new day within 5 s with "Đã sang ngày mới. Đây là nhiệm vụ của hôm nay.", no old xu`, async ({ browser }) => {
    test.setTimeout(120_000);
    const { page } = await newHv(browser, { viewport: PHONE });
    try {
      await openMap(page); // 020's rules box once, out of the way
      await clockToVn(page, '23:59:52');
      const tSet = Date.now();
      const t = await preset(page, ['topic@khach-san', 'temple', 'run-1'], [0, 2, 1], what === 'panel');
      const bal = await balanceOf(page);
      // S26 loaded at ≈ 23:59:53 – 57 with the panel / box open
      await page.reload();
      await expect(missionsButton(page)).toBeVisible({ timeout: 20_000 });
      const frame = what === 'panel' ? await openPanel(page) : page.getByRole('dialog', { name: 'Nhiệm vụ hôm nay' });
      await expect(frame).toBeVisible({ timeout: 6000 });
      await expect(badge(page)).toHaveText('2');
      const opened = Date.now() - tSet;
      console.log(what, 'open at +', opened, 'ms (00:00 at + 8 000 ms)');
      expect(opened).toBeLessThan(8000);
      await expect(frame.locator('.missions-panel__line').filter({ hasText: 'Đã sang ngày mới. Đây là nhiệm vụ của hôm nay.' })).toBeVisible({ timeout: 20_000 });
      const after = Date.now() - tSet - 8000;
      console.log(what, 'switched', after, 'ms after 00:00');
      const now = await api(page, 'GET', '/api/missions/today');
      expect(now.day > t.day).toBe(true);
      for (const m of now.missions) await expect(frame.locator(`[data-mission="${m.id}"]`)).toHaveCount(1);
      await expect(badge(page)).toHaveAttribute('data-badge', 'dot');
      expect(await balanceOf(page)).toBe(bal);
      expect(after).toBeLessThanOrEqual(5000);
      await evidence(page, 'TC-052', what);
    } finally {
      await resetClock(page);
    }
  });
}
