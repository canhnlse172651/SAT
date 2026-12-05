import { expect, test, type Page } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, openMap3d, seedHv, toPlaza, village } from './helpers';

test.afterEach(closeOpened);

async function timedWalk(page: Page, row: string) {
  await page.getByRole('button', { name: 'Chỉ đường', exact: true }).click();
  await page.getByRole('menu', { name: 'Chỉ đường' }).getByRole('menuitem', { name: 'Giao tiếp' }).click();
  const t0 = Date.now();
  await page.getByRole('menu', { name: 'Giao tiếp' }).getByRole('menuitem', { name: row }).click();
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 5000, intervals: [50] }).toBe(true);
  await expect.poll(async () => { const v = await village(page); return !v.player.walking && !v.goal; }, { timeout: 40_000, intervals: [50] }).toBe(true);
  return (Date.now() - t0) / 1000;
}

test('[022:AC-23.6] TC-161 "Chỉ đường" → "Giao tiếp" → "Sân bay" / "Ga tàu" from the plaza: 10 – 15 s each', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await openMap3d(page);
  await toPlaza(page);
  const air = await timedWalk(page, 'Sân bay');
  await evidence(page, 'TC-161', 'airport');
  await page.reload();
  await openMap3d(page);
  await toPlaza(page);
  const sta = await timedWalk(page, 'Ga tàu');
  await evidence(page, 'TC-161', 'station');
  console.log('[TC-161] airport', air, 's, station', sta, 's');
  for (const [k, s] of [['Sân bay', air], ['Ga tàu', sta]] as const) {
    expect(s, `${k} ≥ 10 s`).toBeGreaterThanOrEqual(10);
    expect(s, `${k} ≤ 15 s`).toBeLessThanOrEqual(15);
  }
});
