import { expect, test } from '@playwright/test';
import { closeOpened, evidence, MAP, newHv, quietMap, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-10.4] TC-088 không đủ xu: "Cần thêm 500 xu", "Chơi ngay" mở S26', async ({ browser }) => {
  const { page } = await newHv(browser);
  await wallet(page, { balance: 300 });
  await quietMap(page);
  await page.goto(S24);
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Phụ kiện' }).click();
  await page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: /^Đôi cánh, 800 xu/ }).click();
  await expect(page.getByRole('button', { name: 'Cần thêm 500 xu' })).toBeDisabled();
  await expect(page.getByText('Chơi trò chơi để nhận thêm xu.')).toBeVisible();
  await evidence(page, 'TC-088');
  await page.getByRole('button', { name: 'Chơi ngay' }).click();
  await expect(page).toHaveURL(new RegExp(MAP + '$'));
});
