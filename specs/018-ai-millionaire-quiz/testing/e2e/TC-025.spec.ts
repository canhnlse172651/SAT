import { expect, test } from '@playwright/test';
import { betInput, btn, closeOpened, confirmDialog, evidence, levelSelect, newHv, toBet } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-4.1] TC-025 Hộp "Xác nhận đặt cược" có đủ 4 dòng, "Hủy" và "Xác nhận cược"', async () => {
  const { page } = await newHv({ balance: 500 });
  await toBet(page);
  await levelSelect(page).selectOption('1');
  await betInput(page).fill('100');
  await btn(page, 'Đặt cược').click();
  const d = confirmDialog(page);
  await expect(d).toBeVisible();
  for (const line of [
    'Cược: 100 xu · Cấp: HSK 1',
    'Thắng (đúng ít nhất 18/20 câu): nhận 300 xu.',
    'Sai câu thứ 3: thua và mất toàn bộ 100 xu cược.',
    'Xu cược được trừ ngay khi xác nhận và không được hoàn lại.',
  ])
    await expect(d.getByText(line, { exact: true })).toBeVisible();
  await expect(d.getByRole('button', { name: 'Hủy' })).toBeVisible();
  await expect(d.getByRole('button', { name: 'Xác nhận cược' })).toBeVisible();
  await evidence(page, 'TC-025', 1);
});
