import { expect, test } from '@playwright/test';
import { NOT_FOUND_TEXT, closeOpened, evidence, gv } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-2.3] TC-007 the GV gets A05 on S26 and S27', async ({ browser }) => {
  const { page } = await gv(browser);
  for (const path of ['/giai-tri', '/giai-tri/ai-la-trieu-phu']) {
    await page.goto(path);
    await expect(page.getByText(NOT_FOUND_TEXT)).toBeVisible();
    await expect(page.getByText(/\d xu\b/)).toHaveCount(0);
    await expect(page.locator('[data-village], .village-label, .lobby')).toHaveCount(0);
  }
  await evidence(page, 'TC-007');
});
