import { expect, test } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { api, closeOpened, evidence, newHv, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-20.3] TC-181 HV Nam mua Váy xòe', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 500 });
  await api(page, 'PUT', '/api/me/figure', STARTER_FIGURES.male);
  await page.goto(S24);
  await page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: 'Nữ' }).click();
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Quần / Váy' }).click();
  const shelf = page.getByRole('list', { name: 'Kệ trưng bày' });
  await shelf.getByRole('button', { name: /^Váy xòe,/ }).click();
  await page.getByRole('button', { name: 'Mua · 250 xu' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Mua', exact: true }).click();
  await expect(page.getByText('Đã mua Váy xòe.')).toBeVisible();
  await expect(page.getByText('250 xu', { exact: true }).first()).toBeVisible();
  await expect(shelf.getByRole('button', { name: /^Váy xòe,/ })).toHaveAttribute('aria-label', 'Váy xòe, Đã sở hữu, Nữ');
  await expect(shelf.locator('.shelf-item__owned').first()).toBeAttached();
  expect((await api(page, 'GET', '/api/store')).balance).toBe(250);
  await evidence(page, 'TC-181');
});
