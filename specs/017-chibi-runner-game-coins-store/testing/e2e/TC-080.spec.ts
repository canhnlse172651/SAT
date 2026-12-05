import { expect, test } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { api, closeOpened, evidence, newHv, openLobby, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-9.4] TC-080 mặc thử không đổi nhân vật đã lưu (S10, sảnh chờ)', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 2322, owned: ['hat:beanie', 'top:hoodie', 'bottom:pants'] });
  const saved = { ...STARTER_FIGURES.female, hair: 'bun', hairColor: 'brown', hat: 'beanie', top: 'hoodie', bottom: 'pants' };
  await api(page, 'PUT', '/api/me/figure', saved);
  const before = (await api(page, 'GET', '/api/me/figure')).figure;
  await page.goto('/hv');
  await page.goto(S24);
  await expect(page.locator('[data-booth]')).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
  const shelf = page.getByRole('list', { name: 'Kệ trưng bày' });
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Nón' }).click();
  await shelf.getByRole('button', { name: /^Vương miện,/ }).click();
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Bộ trang phục' }).click();
  await shelf.getByRole('button', { name: /^Áo dài Việt Nam,/ }).click();
  await page.getByRole('button', { name: 'Quay lại' }).click();
  expect((await api(page, 'GET', '/api/me/figure')).figure).toEqual(before);
  // S10
  await page.goto('/hv/ho-so');
  const fig = page.getByRole('img', { name: /^Nhân vật: Nữ/ }).first();
  await expect(fig).toHaveAttribute('aria-label', /Nón: Mũ len/, { timeout: 20_000 });
  await expect(fig).toHaveAttribute('aria-label', /Áo: Áo hoodie/);
  await expect(fig).toHaveAttribute('aria-label', /Quần \/ Váy: Quần dài/);
  await evidence(page, 'TC-080', 1);
  // sảnh trò chạy
  await openLobby(page);
  const lf = page.getByRole('img', { name: /^Nhân vật: Nữ/ }).first();
  await expect(lf).toHaveAttribute('aria-label', /Nón: Mũ len.*Áo: Áo hoodie.*Quần \/ Váy: Quần dài/);
  await expect(lf).not.toHaveAttribute('aria-label', /Vương miện|Áo dài/);
  await evidence(page, 'TC-080', 2);
});
