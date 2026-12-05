import { expect, test } from '@playwright/test';
import { PHONE, RUNNER, closeOpened, newHv } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-9.2] TC-040 "3D" preselected on a new device; the choice is kept', async ({ browser }) => {
  test.setTimeout(120000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await page.goto(RUNNER);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.getByRole('radio', { name: '3D' })).toBeChecked();
  await page.getByRole('radio', { name: 'Chế độ đơn giản' }).check();
  await page.getByRole('button', { name: 'Quay lại bản đồ' }).click();
  await expect(page).toHaveURL(/\/giai-tri$/);
  await page.goto(RUNNER);
  await expect(page.getByRole('radio', { name: 'Chế độ đơn giản' })).toBeChecked();
});
