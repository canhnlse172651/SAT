import { expect, test } from '@playwright/test';
import { NOT_FOUND_TEXT, S28, call, closeOpened, evidence, gvPage } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-1.4] TC-004 a GV opening S28 gets A05 and the API answers 404', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await gvPage(browser);
  await page.goto(S28);
  await expect(page.getByText(NOT_FOUND_TEXT)).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('[data-lucky]')).toHaveCount(0);
  await expect(page.getByText(/Số dư:/)).toHaveCount(0);
  await expect(page.getByText('Vé của tôi')).toHaveCount(0);
  await expect(page.getByText(/Quay số lúc 20:00|Số trúng thưởng/)).toHaveCount(0);
  const r = await call(page, 'GET', '/api/lucky');
  expect(r.status).toBe(404);
  expect(r.body.error.code).toBe('NOT_FOUND');
  await evidence(page, 'TC-004');
});
