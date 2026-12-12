import { expect, test } from '@playwright/test';
import { PHONE, TEMPLE, closeOpened, evidence, newHv, temple } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-1.6] TC-007 S32 load failure shows the error, then "Thử lại" loads it', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  // GET /api/temple answered 500 by a Playwright route
  let fail = true;
  await page.route(/\/api\/temple(\?.*)?$/, (route) =>
    fail && route.request().method() === 'GET'
      ? route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ error: { code: 'INTERNAL', message: 'x', requestId: 'qa' } }),
        })
      : route.continue(),
  );
  // 1. Mở S32
  await page.goto(TEMPLE);
  await expect(page.getByText('Không tải được Chùa. Vui lòng thử lại.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Thử lại' })).toBeVisible();
  await expect(page.locator('.temple-load-error').getByRole('button', { name: 'Quay lại' })).toBeVisible();
  await expect(page.getByText(/Số dư/)).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Cầu nguyện', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Cúng dường', exact: true })).toHaveCount(0);
  await evidence(page, 'TC-007', 1);
  // 2. Bỏ chặn, chọn "Thử lại"
  fail = false;
  await page.getByRole('button', { name: 'Thử lại' }).click();
  await expect(page.getByText('Không tải được Chùa. Vui lòng thử lại.')).toHaveCount(0);
  await expect(page.getByText(/^Số dư: \d/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Ngồi vào bồ đoàn' })).toBeVisible(); // V26-101: the hall's bottom panel
  await expect.poll(async () => (await temple(page)).you, { timeout: 30_000 }).not.toBeNull();
  await evidence(page, 'TC-007', 2);
});
