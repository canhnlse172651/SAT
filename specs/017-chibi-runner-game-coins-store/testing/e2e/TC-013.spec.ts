import { expect, test } from '@playwright/test';
import { closeOpened, evidence, isolatedHv, MAP, openFromList, openLobby, quietMap } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-2.5] TC-013 kho rỗng: "Vào chơi" tắt; Cửa hàng và "Lịch sử xu" vẫn mở', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await isolatedHv(browser, { vocab: false });
  await openLobby(page);
  // V26-96: không có lựa chọn chế độ nào
  await expect(page.getByRole('radio', { name: 'Chế độ đơn giản' })).toHaveCount(0);
  await expect(page.getByText('Chế độ chơi')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Vào chơi' })).toBeDisabled();
  await expect(page.getByText('Kho tự học chưa có đủ từ vựng để chơi. Hãy quay lại sau.')).toBeVisible();
  await evidence(page, 'TC-013', 1);
  await quietMap(page);
  await page.getByRole('button', { name: 'Quay lại bản đồ' }).click();
  await expect(page).toHaveURL(new RegExp(MAP + '$'));
  await openFromList(page, 'store');
  await expect(page).toHaveURL(/\/tu-hoc\/cua-hang$/, { timeout: 30_000 });
  await expect(page.getByRole('heading', { name: 'Cửa hàng' })).toBeVisible();
  await expect(page.getByRole('radiogroup', { name: 'Nhóm' })).toBeVisible({ timeout: 30_000 });
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page).toHaveURL(new RegExp(MAP + '$'));
  await page.getByRole('button', { name: 'Lịch sử xu' }).first().click();
  await expect(page.getByRole('dialog', { name: 'Lịch sử xu' })).toBeVisible();
  await evidence(page, 'TC-013', 2);
});
