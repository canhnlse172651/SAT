import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, mission, newHv, openMap, openPanel, preset, row } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-3.7] [023:AC-3.1] TC-015 old "Mặc thử 3 món ở Cửa hàng": 2 items + the 1st again → 2/3; a 3rd → 3/3 done; row "Chủ đề" · "+30 xu"', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await preset(page, ['try-on', 'run-10', 'restaurant']);
  await page.goto('/tu-hoc/cua-hang');
  const shelf = page.getByRole('list', { name: 'Kệ trưng bày' });
  await expect(shelf).toBeVisible({ timeout: 30_000 });
  const items = shelf.locator('.shelf-item');
  // 1. two different items, then the first again
  await items.nth(0).click();
  await items.nth(1).click();
  await items.nth(0).click();
  await expect.poll(async () => (await mission(page, 'try-on')).progress, { timeout: 5000 }).toBe(2);
  await page.waitForTimeout(1000);
  expect((await mission(page, 'try-on')).progress).toBe(2);
  // 2. a third item
  await items.nth(2).click();
  await expect.poll(async () => (await mission(page, 'try-on')).state, { timeout: 5000 }).toBe('done');
  expect((await mission(page, 'try-on')).progress).toBe(3);
  await evidence(page, 'TC-015', 1);
  // 3. the panel
  await openMap(page);
  await openPanel(page);
  const r = row(page, 'try-on');
  expect((await r.locator('.mission-row__tier').innerText()).trim().toLowerCase()).toBe('chủ đề');
  await expect(r.locator('.mission-row__name')).toHaveText('Mặc thử 3 món ở Cửa hàng');
  await expect(r.locator('.mission-row__xu')).toHaveText('+30 xu');
  await expect(r.locator('.mission-row__count')).toHaveText('3/3');
  await evidence(page, 'TC-015', 2);
});
