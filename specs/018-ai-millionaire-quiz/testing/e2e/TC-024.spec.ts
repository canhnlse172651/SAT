import { expect, test } from '@playwright/test';
import { S25, btn, closeOpened, evidence, newHv, stepChip } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-3.8] TC-024 Không tải được thông tin đặt cược: thông báo + "Thử lại", không "0 xu"; thử lại thành công', async () => {
  const { page } = await newHv({ balance: 100 });
  const blocked = /\/api\/game\/quiz(\?.*)?$/;
  await page.route(blocked, (r) => r.abort());
  await page.goto(S25);
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  for (let k = 0; k < 8; k++) await btn(page, 'Tiếp').click();
  await expect(page.getByText('Không tải được thông tin đặt cược. Vui lòng thử lại.')).toBeVisible({ timeout: 15_000 });
  await expect(btn(page, 'Thử lại')).toBeVisible();
  await expect(page.locator('.quiz-bet')).not.toContainText('0 xu');
  await expect(btn(page, 'Đặt cược')).toBeDisabled();
  await evidence(page, 'TC-024', 1);
  await page.unroute(blocked);
  await btn(page, 'Thử lại').click();
  await expect(page.getByText('Số dư: 100 xu', { exact: true })).toBeVisible({ timeout: 15_000 });
  await expect(btn(page, 'Đặt cược')).toBeEnabled();
  await evidence(page, 'TC-024', 2);
});
