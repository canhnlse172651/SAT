import { expect, test } from '@playwright/test';
import { HD, closeOpened, evidence, kneelingHv, offerBox, openOffering } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-9.6] TC-062 balance 80: "100 xu", "500 xu" off; typing 150 → button off, "Bạn không đủ xu. Số dư: 80 xu."', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await kneelingHv(browser, { viewport: HD, balance: 80 });
  // 1. "Cúng dường"
  await openOffering(page);
  const box = offerBox(page);
  await expect(box.getByRole('button', { name: '100 xu', exact: true })).toBeDisabled();
  await expect(box.getByRole('button', { name: '500 xu', exact: true })).toBeDisabled();
  await expect(box.getByRole('button', { name: '10 xu', exact: true })).toBeEnabled();
  await expect(box.getByRole('button', { name: '50 xu', exact: true })).toBeEnabled();
  await page.waitForTimeout(300);
  await evidence(page, 'TC-062', 1);
  // 2. Nhập "150"
  await box.getByRole('textbox', { name: 'Số xu khác' }).fill('150');
  await expect(box.getByRole('button', { name: /^Cúng dường/ })).toBeDisabled();
  await expect(box.getByText('Bạn không đủ xu. Số dư: 80 xu.', { exact: true })).toBeVisible();
  await evidence(page, 'TC-062', 2);
});
