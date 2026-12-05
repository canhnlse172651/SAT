import { expect, test } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { api, closeOpened, evidence, hvOf, newWorkspace, S24, setPrice, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-16.3] TC-142 giá đổi khi hộp xác nhận đang mở: không trừ xu, giá cập nhật 3.000', async ({ browser }) => {
  test.setTimeout(90_000);
  const a = await newWorkspace(browser);
  const h = await hvOf(browser, a.page);
  await wallet(h.page, { balance: 3500 });
  await api(h.page, 'PUT', '/api/me/figure', { ...STARTER_FIGURES.female });
  const page = h.page;
  await page.goto(S24);
  await page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: 'Nữ' }).click();
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Nón' }).click();
  const item = page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: /^Vương miện,/ });
  await item.click();
  await page.getByRole('button', { name: 'Mua · 2.000 xu' }).click();
  const dlg = page.getByRole('alertdialog').filter({ hasText: 'Mua Vương miện?' });
  await expect(dlg).toBeVisible();
  await setPrice(a.page, 'hat:crown', 3000);
  await dlg.getByRole('button', { name: 'Mua', exact: true }).click();
  await expect(page.getByText('Món này không còn bán hoặc đã đổi giá. Vui lòng tải lại Cửa hàng.')).toBeVisible();
  expect((await api(page, 'GET', '/api/store')).balance).toBe(3500);
  await expect(item).toHaveAttribute('aria-label', 'Vương miện, 3.000 xu, Nữ, Cao cấp');
  await expect(page.locator('.store-detail__facts')).toContainText('3.000 xu');
  await expect(page.locator('[data-booth]')).toHaveAttribute('data-shelf', /hat:crown/);
  await evidence(page, 'TC-142');
});
