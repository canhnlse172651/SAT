import { expect, test } from '@playwright/test';
import { closeOpened, evidence, MAP, newHv, openLobby, play, quietMap, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-8.2] TC-072 số dư "1.250 xu" ở S26, sảnh chờ, S24 và bảng "Kết thúc lượt"', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 1250 });
  await quietMap(page);
  await page.goto(MAP);
  await expect(page.getByText('1.250 xu', { exact: true }).first()).toBeVisible({ timeout: 30_000 });
  await evidence(page, 'TC-072', 1);
  await openLobby(page);
  await expect(page.getByText('1.250 xu', { exact: true })).toBeVisible();
  await page.goto(S24);
  await expect(page.getByText('1.250 xu', { exact: true })).toBeVisible({ timeout: 20_000 });
  await evidence(page, 'TC-072', 2);
  await openLobby(page);
  await play(page, 'Chế độ đơn giản');
  await page.getByRole('button', { name: 'Kết thúc lượt' }).click();
  const panel = page.getByRole('dialog', { name: 'Kết thúc lượt' });
  await expect(panel.getByText('1.250 xu', { exact: true })).toBeVisible({ timeout: 15_000 });
  await evidence(page, 'TC-072', 3);
});
