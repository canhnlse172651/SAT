import { expect, test } from '@playwright/test';
import { balanceOf, betInput, btn, closeOpened, confirmDialog, evidence, levelSelect, newHv, toBet } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-4.7] TC-032 Lỗi mạng khi xác nhận cược: "Chưa đặt cược được…", ô và cấp giữ nguyên, số dư 200 xu', async () => {
  const { page } = await newHv({ balance: 200 });
  await page.route('**/api/game/quiz/rounds', (r) => (r.request().method() === 'POST' ? r.abort() : r.continue()));
  await toBet(page);
  await betInput(page).fill('50');
  await btn(page, 'Đặt cược').click();
  await confirmDialog(page).getByRole('button', { name: 'Xác nhận cược' }).click();
  await expect(page.getByText('Chưa đặt cược được. Vui lòng thử lại.')).toBeVisible({ timeout: 15_000 });
  await expect(betInput(page)).toHaveValue('50');
  await expect(levelSelect(page)).toHaveValue('1');
  await expect(page.getByText('Số dư: 200 xu', { exact: true })).toBeVisible();
  expect(await balanceOf(page)).toBe(200);
  await evidence(page, 'TC-032', 1);
});
