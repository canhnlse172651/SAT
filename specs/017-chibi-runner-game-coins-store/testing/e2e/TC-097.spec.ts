import { expect, test } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { api, call, closeOpened, evidence, newHv, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-11.1] TC-097 trang bị đã mua giữ sau "Đặt lại mặc định" và đăng nhập lại', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page, id } = await newHv(browser);
  await wallet(page, { balance: 0, owned: ['hat:crown'] });
  await api(page, 'PUT', '/api/me/figure', { ...STARTER_FIGURES.female, hat: 'crown' });
  // 1. "Nhân vật của tôi" → "Đặt lại mặc định" (nhãn thật; test case ghi "Đặt lại về mặc định")
  await page.goto('/hv/ho-so');
  await page.getByRole('button', { name: 'Nhân vật của tôi' }).click();
  const dlg = page.getByRole('dialog', { name: 'Nhân vật của tôi' });
  await expect(dlg).toBeVisible({ timeout: 20_000 });
  await dlg.getByRole('button', { name: 'Đặt lại mặc định' }).click();
  await page.getByRole('button', { name: 'Đặt lại', exact: true }).click();
  await expect.poll(async () => (await api(page, 'GET', '/api/me/figure')).figure?.hat ?? null).not.toBe('crown');
  // 2. đăng xuất, đăng nhập lại
  await call(page, 'POST', '/api/auth/logout');
  expect((await call(page, 'GET', '/api/session')).status).toBe(401);
  await api(page, 'POST', '/api/dev/session', { role: 'HV', userId: id }, 201);
  // 3. S24
  await page.goto(S24);
  await page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: 'Nữ' }).click();
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Nón' }).click();
  await expect(page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: /^Vương miện, Đã sở hữu/ })).toBeVisible();
  await evidence(page, 'TC-097', 1);
  await page.goto('/hv/ho-so');
  await page.getByRole('button', { name: 'Nhân vật của tôi' }).click();
  const owned = page.getByRole('dialog', { name: 'Nhân vật của tôi' }).locator('.fg-owned');
  await expect(owned.getByRole('button', { name: /^Vương miện/ })).toBeVisible({ timeout: 20_000 });
  await evidence(page, 'TC-097', 2);
});
