import { expect, test } from '@playwright/test';
import { HD, api, closeOpened, evidence, kneelingHv, offerBox, openOffering, txs } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-10.3] TC-067 a failed offering (network error): "Chưa cúng dường được. Vui lòng thử lại.", 100 xu still chosen, balance unchanged', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await kneelingHv(browser, { viewport: HD, balance: 1250 });
  // lỗi mạng: the offering never reaches the system
  await page.route('**/api/temple/offerings', (r) => r.abort('internetdisconnected'));
  await openOffering(page);
  const box = offerBox(page);
  const q100 = box.getByRole('button', { name: '100 xu', exact: true });
  await q100.click();
  // 1. Xác nhận cúng dường 100 xu
  await box.getByRole('button', { name: 'Cúng dường 100 xu' }).click();
  await page.getByRole('alertdialog', { name: 'Xác nhận cúng dường' }).getByRole('button', { name: 'Xác nhận' }).click();
  await expect(box.getByText('Chưa cúng dường được. Vui lòng thử lại.', { exact: true })).toBeVisible();
  await expect(q100).toHaveAttribute('aria-pressed', 'true');
  await expect(box.getByRole('button', { name: 'Cúng dường 100 xu' })).toBeEnabled();
  await expect(box.getByText('Số dư: 1.250 xu', { exact: true })).toBeVisible();
  await expect(page.locator('.temple-panel__balance')).toHaveText('Số dư: 1.250 xu');
  await expect(page.getByText('Bạn đã cúng dường 100 xu. Cảm ơn tấm lòng của bạn.')).toHaveCount(0);
  await evidence(page, 'TC-067', 1);
  await page.unroute('**/api/temple/offerings');
  expect((await api(page, 'GET', '/api/temple')).balance).toBe(1250);
  expect(await txs(page)).toEqual([]);
});
