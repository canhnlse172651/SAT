import { expect, test } from '@playwright/test';
import { apiStatus, balanceOf, betInput, btn, closeOpened, confirmDialog, evidence, levelSelect, newHv, toBet } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-4.2] TC-026 "Hủy" đóng hộp, giữ ô và cấp, không trừ xu, không có lượt', async () => {
  const { page } = await newHv({ balance: 500 });
  await toBet(page);
  await betInput(page).fill('100');
  await btn(page, 'Đặt cược').click();
  await confirmDialog(page).getByRole('button', { name: 'Hủy' }).click();
  await expect(confirmDialog(page)).toHaveCount(0);
  await expect(betInput(page)).toHaveValue('100');
  await expect(levelSelect(page)).toHaveValue('1');
  await expect(page.getByText('Số dư: 500 xu', { exact: true })).toBeVisible();
  expect(await balanceOf(page)).toBe(500);
  expect(await apiStatus(page)).toBe(false);
  await evidence(page, 'TC-026', 1);
});
