import { expect, test } from '@playwright/test';
import { HD, closeOpened, drag, evidence, label, newHv, openMap, setBalance, village } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-6.4] TC-026 the balance failing to load never blocks the map', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: HD });
  await setBalance(page, 300);
  let block = true;
  await page.route('**/api/game', (r) => (block ? r.abort() : r.continue()));
  await openMap(page);
  await expect(page.getByText('Không tải được số dư.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Thử lại' })).toBeVisible();
  await expect(page.getByText('0 xu', { exact: true })).toHaveCount(0);
  await evidence(page, 'TC-026', 1);
  // 2. drag, zoom, "Cửa hàng"
  const t0 = (await village(page)).target;
  await drag(page, 640, 400, -120, 0);
  expect((await village(page)).target).not.toEqual(t0);
  const z0 = (await village(page)).zoom;
  await page.getByRole('button', { name: 'Phóng to' }).click();
  await expect.poll(async () => (await village(page)).zoom).toBeGreaterThan(z0);
  await label(page, 'store').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/tu-hoc\/cua-hang/);
  // 3. unblocked, back, "Thử lại"
  block = false;
  await page.getByRole('button', { name: 'Quay lại' }).first().click();
  await expect(page).toHaveURL(/\/giai-tri$/);
  const retry = page.getByRole('button', { name: 'Thử lại' });
  if (await retry.isVisible().catch(() => false)) await retry.click();
  await expect(page.locator('.village-bar__balance')).toHaveText('300 xu');
});
