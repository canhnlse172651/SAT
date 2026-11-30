import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, openMap, openPanel, preset, row, village } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-2.6] [023:AC-13.1] [023:AC-13.5] TC-101 "Hoàn thành chủ đề Ga tàu": row, "Đi tới" to the station (3D) and its card (2D)', async ({ browser }) => {
  test.setTimeout(180_000);
  // 1. Panel row.
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await preset(page, ['bridge', 'street-1@ga-tau-san-bay', 'quiz-5']);
  await openMap(page);
  await openPanel(page);
  const r = row(page, 'street-1@ga-tau-san-bay');
  await expect(r.locator('.mission-row__name')).toHaveText('Hoàn thành chủ đề Ga tàu');
  await expect(r.locator('.mission-row__xu')).toHaveText('+40 xu');
  await expect(r.locator('.mission-row__count')).toHaveText('0/3');
  await expect(r.locator('.mission-row__desc')).toHaveText(
    'Vào Ga tàu ở ngoại ô và học hết 3 chặng của câu chuyện trong hôm nay. Mỗi chặng học xong hôm nay được tính một lần.',
  );
  await evidence(page, 'TC-101', 1);
  // 2. 3D: "Đi tới" → target at the "Ga tàu" door, not "Sân bay"; arrival opens nothing.
  await r.getByRole('button', { name: 'Đi tới' }).click();
  await expect.poll(async () => (await village(page)).guide, { timeout: 5000 }).toBe('station');
  await expect
    .poll(async () => { const v = await village(page); const d = v.doors.station; return Math.hypot(v.player.x - d[0], v.player.z - d[1]); }, { timeout: 60_000 })
    .toBeLessThan(2);
  await page.waitForTimeout(1500);
  await expect(page).toHaveURL(/\/giai-tri$/);
  await expect(page.locator('[data-screen="S31"]')).toHaveCount(0);
  await evidence(page, 'TC-101', 2);
  // 3. 2D (no WebGL): panel → "Đi tới": the "Ga tàu" card scrolled into view and focused, nothing opens.
  const d2 = await newHv(browser, { viewport: DESKTOP, noWebGL: true });
  await preset(d2.page, ['bridge', 'street-1@ga-tau-san-bay', 'quiz-5']);
  await openMap(d2.page);
  await openPanel(d2.page);
  await row(d2.page, 'street-1@ga-tau-san-bay').getByRole('button', { name: 'Đi tới' }).click();
  const card = d2.page.locator('[data-item="station"]').first();
  await expect(card).toBeFocused();
  await expect(card).toBeInViewport();
  await d2.page.waitForTimeout(1000);
  await expect(d2.page).toHaveURL(/\/giai-tri$/);
  await evidence(d2.page, 'TC-101', 3);
});
