import { expect, test } from '@playwright/test';
import { HD, closeOpened, label, newHv, openMap } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-7.2] TC-028 loading fails or hangs 15 s → message, "Thử lại", "Quay lại bản đồ"', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  let mode: 'abort' | 'ok' | 'hang' = 'abort';
  await page.route('**/api/game', async (r) => {
    if (mode === 'abort') return r.abort();
    if (mode === 'hang') await new Promise((f) => setTimeout(f, 16_000));
    return r.continue().catch(() => undefined);
  });
  const fail = page.locator('.village-loading[data-loading="failed"]');
  await label(page, 'runner').focus();
  await page.keyboard.press('Enter');
  await expect(fail.getByText('Không tải được Chạy cùng chibi. Vui lòng thử lại.')).toBeVisible({ timeout: 10_000 });
  await expect(fail.getByRole('button', { name: 'Thử lại' })).toBeVisible();
  await expect(fail.getByRole('button', { name: 'Quay lại bản đồ' })).toBeVisible();
  // 2. retry, unblocked
  mode = 'ok';
  await fail.getByRole('button', { name: 'Thử lại' }).click();
  await expect(page).toHaveURL(/chay-cung-chibi$/, { timeout: 15_000 });
  // 3. a 16 s hang
  await page.getByRole('button', { name: 'Quay lại bản đồ' }).click();
  await expect(label(page, 'runner')).toBeVisible({ timeout: 30_000 });
  mode = 'hang';
  await label(page, 'runner').focus();
  await page.keyboard.press('Enter');
  await expect(fail.getByText('Không tải được Chạy cùng chibi. Vui lòng thử lại.')).toBeVisible({ timeout: 17_000 });
  await expect(page).toHaveURL(/\/giai-tri$/);
  // 4. "Quay lại bản đồ"
  await fail.getByRole('button', { name: 'Quay lại bản đồ' }).click();
  await expect(fail).toHaveCount(0);
  await expect(page).toHaveURL(/\/giai-tri$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Giải trí' })).toBeVisible();
});
