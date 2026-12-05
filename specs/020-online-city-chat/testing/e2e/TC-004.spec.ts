import { expect, test } from '@playwright/test';
import { city, closeOpened, dismissBoxes, evidence, openCity, player, state, waitOnline, waitScene, within } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-1.4] TC-004 leaving S26 in the app (loading screen, "Quay lại", đăng xuất) removes B from A within 2 s and "Đang online" drops', async ({ browser }) => {
  test.setTimeout(240_000);
  const { hvs: [a, b] } = await city(browser, ['', '']);
  await openCity(a!.page);
  await openCity(b!.page);
  await waitOnline(a!.page, 2);
  const gone = async () => {
    const t = await within(async () => !(await player(a!.page, b!.id)) && (await state(a!.page)).online === 1, 15_000, 25);
    // and B stays off A's map while away (sampled for 4 s)
    for (let k = 0; k < 20; k++) {
      expect(!!(await player(a!.page, b!.id)), 'B is back on A while away from S26 (' + k * 200 + ' ms after removal)').toBe(false);
      await a!.page.waitForTimeout(200);
    }
    return t;
  };
  // 1. "Chạy cùng chibi" → loading screen
  await b!.page.locator('.village-label[data-item="runner"]').click();
  await b!.page.locator('.village-loading[data-loading="loading"]').waitFor({ timeout: 60_000 });
  expect(await gone(), 'after the loading screen').toBeLessThanOrEqual(2000);
  // 2. back to the map, then "Quay lại"
  await expect(b!.page).toHaveURL(/chay-cung-chibi/, { timeout: 60_000 });
  await b!.page.getByRole('button', { name: 'Quay lại bản đồ' }).click();
  await waitScene(b!.page);
  await within(async () => (await state(b!.page)).connection === 'online', 30_000);
  await dismissBoxes(b!.page);
  await waitOnline(a!.page, 2);
  await b!.page.getByRole('button', { name: 'Quay lại', exact: true }).click();
  expect(await gone(), 'after "Quay lại"').toBeLessThanOrEqual(2000);
  // 3. back to the map, then sign out (from another tab of B — S26 itself has no sign-out button)
  await openCity(b!.page);
  await waitOnline(a!.page, 2);
  const other = await b!.ctx.newPage();
  await other.goto('/hv/ho-so');
  await other.getByRole('button', { name: 'Đăng xuất', exact: true }).click();
  await expect(other).toHaveURL(/dang-nhap/, { timeout: 10_000 });
  const t = await within(async () => !(await player(a!.page, b!.id)), 20_000, 25);
  console.log('TC-004 sign-out removal ms', t);
  await evidence(a!.page, 'TC-004', 1);
  expect(t, 'after signing out').toBeLessThanOrEqual(2000);
});
