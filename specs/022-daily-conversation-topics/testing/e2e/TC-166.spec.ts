import { expect, test, type Page } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, openMap3d, seedHv, toPlaza, village } from './helpers';

test.afterEach(closeOpened);

const focused = (page: Page) =>
  page.evaluate(() => {
    const e = document.activeElement as HTMLElement | null;
    return { name: e?.querySelector('.village-guide__name')?.textContent?.trim() ?? e?.textContent?.trim() ?? '', dest: e?.getAttribute('data-dest') ?? '', menu: e?.closest('[role="menu"]')?.getAttribute('aria-label') ?? '' };
  });

test('[022:AC-24.3] TC-166 keyboard: "Chỉ đường" → "Giao tiếp" → rows 8 "Ga tàu", 9 "Sân bay"; End / Home / ← ; Enter on "Ga tàu" walks there', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await openMap3d(page);
  await toPlaza(page);
  // 1. Tab to "Chỉ đường", Enter
  let ok = false;
  for (let i = 0; i < 60 && !ok; i++) {
    await page.keyboard.press('Tab');
    ok = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') === 'Chỉ đường');
  }
  expect(ok, 'Tab reaches "Chỉ đường"').toBe(true);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('menu', { name: 'Chỉ đường' })).toBeVisible();
  // 2. down to "Giao tiếp", →
  for (let i = 0; i < 10 && (await focused(page)).name !== 'Giao tiếp'; i++) await page.keyboard.press('ArrowDown');
  expect((await focused(page)).name).toBe('Giao tiếp');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('menu', { name: 'Giao tiếp' })).toBeVisible();
  await page.waitForTimeout(200);
  const f0 = await focused(page);
  expect(f0.menu).toBe('Giao tiếp');
  expect(f0.name).toBe('Nhà hàng');
  // 3. through the 9 rows
  const seen = [f0.name];
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('ArrowDown');
    seen.push((await focused(page)).name);
  }
  console.log('[TC-166] rows', JSON.stringify(seen));
  expect(seen).toHaveLength(9);
  expect(seen[7]).toBe('Ga tàu');
  expect(seen[8]).toBe('Sân bay');
  // the accessible position of the two rows in the group (menuitem k of n)
  const pos = await page.getByRole('menu', { name: 'Giao tiếp' }).getByRole('menuitem').evaluateAll((els) => els.map((e) => e.querySelector('.village-guide__name')?.textContent?.trim()));
  expect(pos.indexOf('Ga tàu') + 1).toBe(8);
  expect(pos.indexOf('Sân bay') + 1).toBe(9);
  expect(pos).toHaveLength(9);
  await page.keyboard.press('Home');
  expect((await focused(page)).name).toBe('Nhà hàng');
  await page.keyboard.press('End');
  expect((await focused(page)).name).toBe('Sân bay');
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('menu', { name: 'Giao tiếp' })).toHaveCount(0);
  expect((await focused(page)).name).toBe('Giao tiếp');
  await evidence(page, 'TC-166', 1);
  // 4. reopen, Enter on "Ga tàu"
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(200);
  for (let i = 0; i < 12 && (await focused(page)).name !== 'Ga tàu'; i++) await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('menu', { name: 'Chỉ đường' })).toHaveCount(0);
  await page.waitForTimeout(300);
  const v = await village(page);
  expect(v.guide).toBe('station');
  expect(v.player.walking).toBe(true);
  await expect.poll(async () => { const w = await village(page); return Math.hypot(w.player.x - w.doors.station[0], w.player.z - w.doors.station[1]) < 1.5 && !w.player.walking; }, { timeout: 40_000 }).toBe(true);
  await evidence(page, 'TC-166', 2);
});
