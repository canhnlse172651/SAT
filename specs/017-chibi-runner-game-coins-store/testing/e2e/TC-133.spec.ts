import { expect, test } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { api, closeOpened, evidence, hvOf, newWorkspace, S24, setPrice, T28 } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-15.1] TC-133 "Khôi phục giá mặc định": hộp xác nhận, giá 2.000, HV thấy 2.000', async ({ browser }) => {
  test.setTimeout(90_000);
  const a = await newWorkspace(browser);
  const h = await hvOf(browser, a.page);
  await api(h.page, 'PUT', '/api/me/figure', { ...STARTER_FIGURES.female });
  await setPrice(a.page, 'hat:crown', 3000);
  await a.page.goto(T28);
  const field = a.page.getByRole('textbox', { name: 'Giá (xu) của Vương miện' });
  await expect(field).toHaveValue('3000', { timeout: 20_000 });
  await a.page.getByRole('button', { name: 'Khôi phục giá mặc định của Vương miện' }).click();
  const dlg = a.page.getByRole('alertdialog').or(a.page.getByRole('dialog', { name: 'Khôi phục giá mặc định' }));
  await expect(dlg.getByText('Khôi phục giá mặc định 2.000 xu cho Vương miện?')).toBeVisible();
  await evidence(a.page, 'TC-133', 1);
  await dlg.getByRole('button', { name: 'Khôi phục', exact: true }).click();
  await expect(field).toHaveValue('2000');
  await expect(a.page.getByText('Đã khôi phục giá mặc định cho Vương miện.')).toBeVisible();
  await evidence(a.page, 'TC-133', 2);
  await h.page.goto(S24);
  await h.page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: 'Nữ' }).click();
  await expect(h.page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: /^Vương miện,/ })).toHaveAttribute('aria-label', 'Vương miện, 2.000 xu, Nữ, Cao cấp');
});
