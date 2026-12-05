import { expect, test } from '@playwright/test';
import { PHONE, RUNNER, closeOpened, newHv, setBalance } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-8.7] TC-038 the lobby when its data fails: message, "Thử lại", no "0 xu", "Vào chơi" off', async ({ browser }) => {
  test.setTimeout(120000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await setBalance(page, 240);
  let block = true;
  await page.route('**/api/game', (r) => (block ? r.abort() : r.continue()));
  await page.goto(RUNNER);
  await expect(page.getByText('Không tải được thông tin trò chơi. Vui lòng thử lại.')).toBeVisible();
  await expect(page.getByText('0 xu', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Vào chơi' })).toBeDisabled();
  block = false;
  await page.getByRole('button', { name: 'Thử lại' }).click();
  await expect(page.locator('.lobby__balance')).toHaveText('240 xu');
  await expect(page.getByRole('button', { name: 'Vào chơi' })).toBeEnabled();
});
