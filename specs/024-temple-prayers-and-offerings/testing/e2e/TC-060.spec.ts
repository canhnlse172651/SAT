import { expect, test } from '@playwright/test';
import { HD, api, closeOpened, evidence, kneelingHv, offerBox, openOffering, txs } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-9.4] TC-060 "Cúng dường 100 xu" asks "Xác nhận cúng dường"; "Hủy" keeps the amount and debits nothing', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await kneelingHv(browser, { viewport: HD, balance: 1250 });
  await openOffering(page);
  const box = offerBox(page);
  const q100 = box.getByRole('button', { name: '100 xu', exact: true });
  await q100.click();
  // 1. "Cúng dường 100 xu"
  await box.getByRole('button', { name: 'Cúng dường 100 xu' }).click();
  const ask = page.getByRole('alertdialog', { name: 'Xác nhận cúng dường' });
  await expect(ask).toBeVisible();
  await expect(ask.getByText('Bạn cúng dường 100 xu. Xu đã cúng dường không được hoàn lại.', { exact: true })).toBeVisible();
  await expect(ask.getByRole('button', { name: 'Hủy' })).toBeVisible();
  await expect(ask.getByRole('button', { name: 'Xác nhận' })).toBeVisible();
  await page.waitForTimeout(300);
  await evidence(page, 'TC-060', 1);
  // 2. "Hủy"
  await ask.getByRole('button', { name: 'Hủy' }).click();
  await expect(ask).toHaveCount(0);
  await expect(box).toBeVisible();
  await expect(q100).toHaveAttribute('aria-pressed', 'true');
  await expect(box.getByRole('button', { name: 'Cúng dường 100 xu' })).toBeEnabled();
  await expect(box.getByText('Số dư: 1.250 xu', { exact: true })).toBeVisible();
  expect((await api(page, 'GET', '/api/temple')).balance).toBe(1250);
  expect(await txs(page)).toEqual([]);
  await page.waitForTimeout(300);
  await evidence(page, 'TC-060', 2);
});
