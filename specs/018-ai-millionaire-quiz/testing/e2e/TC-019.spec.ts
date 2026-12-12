import { expect, test } from '@playwright/test';
import { balanceOf, betInput, btn, closeOpened, confirmDialog, evidence, newHv, toBet } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-3.3] TC-019 Số xu cược không phải số nguyên → "Nhập số xu cược là số nguyên."; "1.000" mở hộp xác nhận', async () => {
  const { page } = await newHv({ balance: 1250 });
  await toBet(page);
  for (const v of ['', '12,5', '-5', 'abc', '1 000']) {
    await betInput(page).fill(v);
    await btn(page, 'Đặt cược').click();
    await expect(page.getByText('Nhập số xu cược là số nguyên.', { exact: true }), `"${v}"`).toBeVisible();
    await expect(confirmDialog(page)).toHaveCount(0);
    await expect(page.getByText('Số dư: 1.250 xu', { exact: true })).toBeVisible();
  }
  await evidence(page, 'TC-019', 1);
  expect(await balanceOf(page)).toBe(1250);
  await betInput(page).fill('1.000');
  await btn(page, 'Đặt cược').click();
  await expect(confirmDialog(page)).toBeVisible();
  await expect(confirmDialog(page).getByText(/^Cược: 1\.000 xu/)).toBeVisible();
  await evidence(page, 'TC-019', 2);
});
