import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, offerApi, setBalance } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-10.4] TC-069 after the offering the balance 1.150 xu shows on S24 and S28', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  // vừa cúng dường 100 xu (số dư 1.150)
  await setBalance(page, 1250);
  expect((await offerApi(page, 100)).status).toBe(201);
  // 1. Mở S24 Cửa hàng
  await page.goto('/tu-hoc/cua-hang');
  await expect(page.locator('.store-bar__balance')).toContainText('1.150 xu', { timeout: 30_000 });
  console.log('S24', await page.locator('.store-bar__balance').innerText());
  await evidence(page, 'TC-069', 'S24');
  // … S28
  await page.goto('/giai-tri/so-may-man');
  await expect(page.locator('.lucky-bar__balance')).toContainText('1.150 xu', { timeout: 30_000 });
  console.log('S28', await page.locator('.lucky-bar__balance').innerText());
  await evidence(page, 'TC-069', 'S28');
});
