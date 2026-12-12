import { expect, test } from '@playwright/test';
import { closeOpened, evidence, MAP, newHv, quietMap } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-8.5] TC-076 "Lịch sử xu" trống', async ({ browser }) => {
  const { page } = await newHv(browser);
  await quietMap(page);
  await page.goto(MAP);
  await page.getByRole('button', { name: 'Lịch sử xu' }).first().click();
  await expect(page.getByRole('dialog', { name: 'Lịch sử xu' }).getByText('Chưa có giao dịch nào. Chơi một lượt để nhận xu đầu tiên.')).toBeVisible();
  await evidence(page, 'TC-076');
});
