import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, newHv } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-3.1] TC-010 the S13 "Trò chơi" card opens S26', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await page.goto('/tu-hoc');
  // precondition of the test case: S13 has the "Trò chơi" card of 012
  await expect(page.getByText(/Đang xây dựng/), 'S13 is still a placeholder (012 not built) → Bị chặn').toHaveCount(0);
  await page.getByRole('link', { name: /Trò chơi/ }).first().click();
  await expect(page).toHaveURL(/\/giai-tri$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Giải trí' })).toBeVisible();
});
