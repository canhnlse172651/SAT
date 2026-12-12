import { expect, test } from '@playwright/test';
import { MAP, apiStatus, btn, closeOpened, evidence, newHv, openS25, quietMap, stepChip, toBet } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-1.7] TC-009 "Thoát" ở "Thể lệ" và ở "Đặt cược" mở bản đồ S26, số dư không đổi, không có lượt', async () => {
  const { page } = await newHv({ balance: 100 });
  await quietMap(page);
  await openS25(page);
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  await btn(page, 'Tiếp').click();
  await btn(page, 'Tiếp').click();
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 3/8');
  await btn(page, 'Thoát').click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`), { timeout: 20_000 });
  await expect(page.getByText('100 xu').first()).toBeVisible({ timeout: 30_000 });
  await evidence(page, 'TC-009', 1);
  await toBet(page);
  await btn(page, 'Thoát').click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`), { timeout: 20_000 });
  await expect(page.getByText('100 xu').first()).toBeVisible({ timeout: 30_000 });
  await evidence(page, 'TC-009', 2);
  expect(await apiStatus(page)).toBe(false);
});
