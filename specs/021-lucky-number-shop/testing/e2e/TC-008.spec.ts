import { expect, test } from '@playwright/test';
import { DESKTOP, bodyPoint, bringIntoView, closeOpened, evidence, newHv, openMap, village, waitLoaded } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-2.2] TC-008 tapping the shop walks the chibi to its door (highlighted), then S28 opens at once; from the door it opens at once', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await openMap(page);
  await bringIntoView(page, 'lucky');
  const [x, y] = await bodyPoint(page, 'lucky');
  const seen = { highlight: false, loading: false, lobby: false };
  await page.mouse.click(x, y);
  for (let k = 0; k < 200 && !/so-may-man/.test(page.url()); k++) {
    const v = await village(page).catch(() => null);
    if (v?.player?.walking && v.highlight === 'lucky') seen.highlight = true;
    if (await page.getByText(/Đang tải/).isVisible().catch(() => false)) seen.loading = true;
    await page.waitForTimeout(80);
  }
  await expect(page).toHaveURL(/\/giai-tri\/so-may-man$/, { timeout: 2000 });
  if (await page.getByText(/^Đang tải/).isVisible().catch(() => false)) seen.loading = true;
  seen.lobby = await page.getByRole('button', { name: 'Vào chơi' }).isVisible().catch(() => false);
  await waitLoaded(page);
  console.log(JSON.stringify(seen));
  expect(seen).toEqual({ highlight: true, loading: false, lobby: false });
  await evidence(page, 'TC-008', 's28');
  // 2. back on S26, standing at the door → tap again
  const ok = page.getByRole('button', { name: 'Tôi đã hiểu' });
  if (await ok.isVisible().catch(() => false)) await ok.click();
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page).toHaveURL(/\/giai-tri$/);
  await expect.poll(async () => (await village(page).catch(() => ({}))).scene, { timeout: 30_000 }).toBe('3d');
  await page.waitForTimeout(800);
  const [x2, y2] = await bodyPoint(page, 'lucky');
  const t0 = Date.now();
  await page.mouse.click(x2, y2);
  await expect(page).toHaveURL(/\/giai-tri\/so-may-man$/, { timeout: 3000 });
  console.log('second tap → S28 after', Date.now() - t0, 'ms');
  expect(Date.now() - t0).toBeLessThan(1500);
});
