import { expect, test } from '@playwright/test';
import { btn, closeOpened, evidence, newHv, stepChip, toBet } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-2.6] TC-015 "Xem lại thể lệ" mở lại "Bước 1/8"; chỉ "Tiếp" ở bước 8 mở lại "Đặt cược"', async () => {
  const { page } = await newHv({ balance: 100 });
  await toBet(page);
  await btn(page, 'Xem lại thể lệ').click();
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8');
  for (let i = 0; i < 7; i++) await btn(page, 'Tiếp').click();
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 8/8');
  await expect(page.getByRole('heading', { name: 'Đặt cược' })).toHaveCount(0);
  await btn(page, 'Tiếp').click();
  await expect(page.getByRole('heading', { name: 'Đặt cược' })).toBeVisible();
  await evidence(page, 'TC-015', 1);
});
