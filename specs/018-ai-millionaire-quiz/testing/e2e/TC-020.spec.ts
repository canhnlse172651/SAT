import { expect, test } from '@playwright/test';
import { balanceOf, betInput, btn, closeOpened, confirmDialog, evidence, newHv, toBet } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-3.4] TC-020 Cược 9 → "Số xu cược tối thiểu là 10 xu."; cược 10 mở hộp xác nhận', async () => {
  const { page } = await newHv({ balance: 100 });
  await toBet(page);
  await betInput(page).fill('9');
  await btn(page, 'Đặt cược').click();
  await expect(page.getByText('Số xu cược tối thiểu là 10 xu.', { exact: true })).toBeVisible();
  await expect(confirmDialog(page)).toHaveCount(0);
  expect(await balanceOf(page)).toBe(100);
  await evidence(page, 'TC-020', 1);
  await betInput(page).fill('10');
  await btn(page, 'Đặt cược').click();
  await expect(confirmDialog(page)).toBeVisible();
  await evidence(page, 'TC-020', 2);
});
