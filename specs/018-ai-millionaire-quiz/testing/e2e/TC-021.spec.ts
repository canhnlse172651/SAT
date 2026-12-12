import { expect, test } from '@playwright/test';
import { betInput, btn, closeOpened, confirmDialog, evidence, newHv, toBet } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-3.5] TC-021 Cược lớn hơn số dư bị từ chối; cược đúng bằng số dư mở hộp xác nhận', async () => {
  const { page } = await newHv({ balance: 1250 });
  await toBet(page);
  await betInput(page).fill('1.251');
  await btn(page, 'Đặt cược').click();
  await expect(page.getByText('Số xu cược không được lớn hơn số dư 1.250 xu.', { exact: true })).toBeVisible();
  await expect(confirmDialog(page)).toHaveCount(0);
  await evidence(page, 'TC-021', 1);
  await betInput(page).fill('1.250');
  await btn(page, 'Đặt cược').click();
  await expect(confirmDialog(page).getByText(/^Cược: 1\.250 xu/)).toBeVisible();
  await evidence(page, 'TC-021', 2);
});
