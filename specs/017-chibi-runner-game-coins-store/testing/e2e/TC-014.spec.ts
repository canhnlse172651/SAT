import { expect, test } from '@playwright/test';
import { closeOpened, evidence, LOBBY, newHv, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-2.6] TC-014 không tải được thông tin trò chơi → thông báo + "Thử lại"', async ({ browser }) => {
  const { page } = await newHv(browser);
  await wallet(page, { balance: 1250 });
  const rx = /\/api\/game$/;
  await page.route(rx, (r) => r.abort());
  await page.goto(LOBBY);
  await expect(page.getByText('Không tải được thông tin trò chơi. Vui lòng thử lại.')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole('button', { name: 'Thử lại' })).toBeVisible();
  await expect(page.getByText(/^0 xu$/)).toHaveCount(0);
  await expect(page.getByText(/Hôm nay: 0\/300/)).toHaveCount(0);
  const playBtn = page.getByRole('button', { name: 'Vào chơi' });
  await expect(playBtn).toBeDisabled();
  await evidence(page, 'TC-014', 1);
  await page.unroute(rx);
  await page.getByRole('button', { name: 'Thử lại' }).click();
  await expect(page.getByText('1.250 xu', { exact: true })).toBeVisible();
  await expect(playBtn).toBeEnabled();
  await evidence(page, 'TC-014', 2);
});
