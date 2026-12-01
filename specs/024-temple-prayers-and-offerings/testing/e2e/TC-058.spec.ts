import { expect, test } from '@playwright/test';
import { HD, closeOpened, evidence, kneelingHv, offerBox, openOffering } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-9.2] TC-058 a quick amount or a typed whole number marks the amount and turns "Cúng dường {a} xu" on', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await kneelingHv(browser, { viewport: HD, balance: 1250 });
  await openOffering(page);
  const box = offerBox(page);
  // 1. Chọn "100 xu"
  const q100 = box.getByRole('button', { name: '100 xu', exact: true });
  await q100.click();
  await expect(q100).toHaveAttribute('aria-pressed', 'true');
  await expect(box.getByRole('button', { name: 'Cúng dường 100 xu' })).toBeEnabled();
  await evidence(page, 'TC-058', 1);
  // 2. Nhập "250" vào "Số xu khác"
  await box.getByRole('textbox', { name: 'Số xu khác' }).fill('250');
  await expect(box.getByRole('button', { name: 'Cúng dường 250 xu' })).toBeEnabled();
  await expect(q100).toHaveAttribute('aria-pressed', 'false');
  await evidence(page, 'TC-058', 2);
});
