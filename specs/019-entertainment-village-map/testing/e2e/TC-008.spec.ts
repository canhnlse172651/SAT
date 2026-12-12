import { expect, test } from '@playwright/test';
import { NOT_FOUND_TEXT, PHONE, closeOpened, newHv } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-2.4] TC-008 unknown games under /giai-tri answer A05', async ({ browser }) => {
  const { page } = await newHv(browser, { viewport: PHONE });
  for (const path of ['/giai-tri/khong-co', '/giai-tri/sap-ra-mat', '/giai-tri/cua-hang']) {
    await page.goto(path);
    await expect(page.getByText(NOT_FOUND_TEXT), path).toBeVisible();
  }
});
