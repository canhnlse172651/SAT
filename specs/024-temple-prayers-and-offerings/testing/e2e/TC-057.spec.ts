import { expect, test } from '@playwright/test';
import { HD, closeOpened, evidence, kneelingHv, offerBox, openOffering } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-9.1] TC-057 never offered: "Bạn đã cúng dường tổng cộng 0 xu"', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await kneelingHv(browser, { viewport: HD, balance: 300 });
  // 1. "Cúng dường"
  await openOffering(page);
  await expect(offerBox(page).getByText('Bạn đã cúng dường tổng cộng 0 xu', { exact: true })).toBeVisible();
  await page.waitForTimeout(300);
  await evidence(page, 'TC-057', 1);
});
