import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, newPage, T28 } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-15.5] TC-138 HV mở T28 → S01; chưa đăng nhập → A01', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser);
  await page.goto(T28);
  await expect(page).toHaveURL(/\/hv$/, { timeout: 15_000 });
  await expect(page.getByText('Giá Cửa hàng')).toHaveCount(0);
  await expect(page.getByText(/Mặc định: \d/)).toHaveCount(0);
  await evidence(page, 'TC-138', 1);
  const anon = await newPage(browser);
  await anon.page.goto(T28);
  await expect(anon.page).toHaveURL(/\/dang-nhap/, { timeout: 15_000 });
  await evidence(anon.page, 'TC-138', 2);
});
