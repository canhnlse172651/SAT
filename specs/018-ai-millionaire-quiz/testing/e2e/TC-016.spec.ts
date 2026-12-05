import { expect, test } from '@playwright/test';
import { betInput, btn, closeOpened, evidence, levelSelect, newHv, toBet } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-3.1] TC-016 Bảng "Đặt cược": số dư 1.250 xu, cấp HSK, ô trống, giới hạn, các nút', async () => {
  const { page } = await newHv({ balance: 1250 });
  await toBet(page);
  await expect(page.getByRole('heading', { name: 'Đặt cược' })).toBeVisible();
  await expect(page.getByText('Số dư: 1.250 xu', { exact: true })).toBeVisible();
  await expect(levelSelect(page)).toBeVisible();
  await expect(betInput(page)).toHaveValue('');
  await expect(page.getByText('Tối thiểu 10 xu, tối đa 1.250 xu.', { exact: true })).toBeVisible();
  for (const n of ['Đặt cược', 'Xem lại thể lệ', 'Thoát']) await expect(btn(page, n)).toBeVisible();
  await evidence(page, 'TC-016', 1);
});
