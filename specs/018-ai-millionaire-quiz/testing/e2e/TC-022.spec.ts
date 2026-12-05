import { expect, test } from '@playwright/test';
import { MAP, betInput, btn, closeOpened, evidence, newHv, quietMap, toBet } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-3.6] TC-022 Số dư 9 xu: ô và "Đặt cược" tắt, lời nhắc, "Về Trò chơi" mở bản đồ S26', async () => {
  const { page } = await newHv({ balance: 9 });
  await quietMap(page);
  await toBet(page);
  await expect(betInput(page)).toBeDisabled();
  await expect(btn(page, 'Đặt cược')).toBeDisabled();
  await expect(page.getByText('Bạn cần ít nhất 10 xu để đặt cược. Chơi trò chơi chạy để nhận thêm xu.', { exact: true })).toBeVisible();
  await evidence(page, 'TC-022', 1);
  await btn(page, 'Về Trò chơi').click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`), { timeout: 20_000 });
  await expect(page.locator('[data-village]')).toBeAttached({ timeout: 30_000 });
  await evidence(page, 'TC-022', 2);
});
