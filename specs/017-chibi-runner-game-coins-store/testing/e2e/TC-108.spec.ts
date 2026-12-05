import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, openLobby, playButton } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-12.5] TC-108 WebGL tắt: "3D" tắt, Chế độ đơn giản chọn sẵn, thông báo, nhân vật 2D', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { noWebGL: true });
  await openLobby(page);
  await expect(page.getByRole('radio', { name: '3D', exact: true })).toBeDisabled();
  await expect(page.getByRole('radio', { name: 'Chế độ đơn giản', exact: true })).toBeChecked();
  await expect(page.getByText('Thiết bị của bạn không chạy được trò chơi 3D. Hãy dùng Chế độ đơn giản.')).toBeVisible();
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.getByRole('img', { name: /^Nhân vật/ }).first()).toBeVisible();
  await expect(page.getByText(/Hôm nay: \d+\/300 xu/)).toBeVisible();
  await expect(page.getByText(/^Kỷ lục: /)).toBeVisible();
  await evidence(page, 'TC-108', 1);
  await playButton(page).click();
  await expect(page).toHaveURL(/luot-choi/);
  await expect(page.getByText('Câu 1/10')).toBeVisible({ timeout: 20_000 });
  await page.waitForTimeout(1650);
  await page.getByRole('group', { name: 'Đáp án' }).getByRole('button').first().click();
  await expect(page.getByRole('button', { name: 'Câu tiếp' })).toBeVisible();
  await evidence(page, 'TC-108', 2);
});
