import { expect, test } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { api, closeOpened, evidence, newHv, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-11.2] TC-098 "Trang bị của tôi" có đúng các món sở hữu; món chưa sở hữu không mặc được', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 0, owned: ['hat:crown', 'shoes:leather'] });
  await api(page, 'PUT', '/api/me/figure', { ...STARTER_FIGURES.female });
  await page.goto('/hv/ho-so');
  await page.getByRole('button', { name: 'Nhân vật của tôi' }).click();
  const dlg = page.getByRole('dialog', { name: 'Nhân vật của tôi' });
  const owned = dlg.locator('.fg-owned');
  await expect(owned.getByRole('heading', { name: 'Trang bị của tôi' })).toBeVisible({ timeout: 20_000 });
  const tiles = owned.locator('button.fg-tile');
  await expect(tiles).toHaveCount(2);
  const names = (await tiles.evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') ?? ''))).map((s) => s.split(',')[0]);
  expect(names.sort()).toEqual(['Giày da', 'Vương miện']);
  // 2. "Áo dài Việt Nam" (chưa sở hữu): không có ô nào để mặc
  await expect(dlg.getByRole('button', { name: /Áo dài Việt Nam/ })).toHaveCount(0);
  await evidence(page, 'TC-098');
});
