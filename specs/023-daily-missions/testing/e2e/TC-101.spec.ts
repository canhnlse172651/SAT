import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, openMap, openPanel, preset, row, village } from './helpers';

test.afterEach(closeOpened);

// V26-96: the 2D step is gone.
test('[023:AC-2.6] [023:AC-13.1] TC-101 "Hoàn thành chủ đề Ga tàu": row and "Đi tới" to the station door on the 3D map, nothing opens', async ({ browser }) => {
  test.setTimeout(180_000);
  // 1. Panel row.
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await preset(page, ['topic@ga-tau-san-bay', 'temple', 'quiz-1']);
  await openMap(page);
  await openPanel(page);
  const r = row(page, 'topic@ga-tau-san-bay');
  await expect(r.locator('.mission-row__name')).toHaveText('Hoàn thành chủ đề Ga tàu');
  await expect(r.locator('.mission-row__xu')).toHaveText('+50 xu');
  await expect(r.locator('.mission-row__count')).toHaveText('0/3');
  await expect(r.locator('.mission-row__desc')).toHaveText(
    'Vào Ga tàu ở ngoại ô và học hết 3 chặng của câu chuyện trong hôm nay. Mỗi chặng học xong hôm nay được tính một lần.',
  );
  await evidence(page, 'TC-101', 1);
  // 2. 3D: "Đi tới" → target at the "Ga tàu" door, not "Sân bay"; arrival opens nothing.
  await r.getByRole('button', { name: 'Đi tới' }).click();
  await expect.poll(async () => (await village(page)).guide, { timeout: 5000 }).toBe('station');
  await expect
    .poll(async () => { const v = await village(page); const d = v.doors.station; return Math.hypot(v.player.x - d[0], v.player.z - d[1]); }, { timeout: 90_000 })
    .toBeLessThan(2);
  await page.waitForTimeout(1500);
  await expect(page).toHaveURL(/\/giai-tri$/);
  await expect(page.locator('[data-screen="S31"]')).toHaveCount(0);
  await evidence(page, 'TC-101', 2);
});
