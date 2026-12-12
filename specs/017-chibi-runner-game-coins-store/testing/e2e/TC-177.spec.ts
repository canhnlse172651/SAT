import { expect, test } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { api, closeOpened, evidence, newHv, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-19.3] TC-177 mặc thử món giới tính khác: đổi nhân vật gốc, giữ da / tóc, bỏ món không hợp', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 500, owned: ['hat:fedora'] });
  await api(page, 'PUT', '/api/me/figure', { ...STARTER_FIGURES.male, skin: 'brown', hair: 'spiky', hat: 'fedora' });
  await page.goto(S24);
  const booth = page.locator('[data-booth]');
  await expect(booth).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
  const shelf = page.getByRole('list', { name: 'Kệ trưng bày' });
  const pick = (r: string, v: string) => page.getByRole('radiogroup', { name: r }).getByRole('radio', { name: v }).click();
  await pick('Giới tính', 'Nữ');
  await pick('Nhóm', 'Quần / Váy');
  await shelf.getByRole('button', { name: /^Váy xòe,/ }).click();
  let t = (await booth.getAttribute('data-tryon'))!;
  console.log(t);
  expect(t).toMatch(/^Nhân vật: Nữ, Màu da: Nâu, Tóc ngắn dựng/);
  expect(t).toContain('Quần / Váy: Váy xòe');
  expect(t).not.toContain('Mũ phớt');
  await expect(page.getByRole('button', { name: 'Mua · 250 xu' })).toBeEnabled();
  await evidence(page, 'TC-177', 1);
  await pick('Nhóm', 'Giày dép');
  await pick('Giới tính', 'Chung');
  await shelf.getByRole('button', { name: /^Bốt,/ }).click();
  t = (await booth.getAttribute('data-tryon'))!;
  console.log(t);
  expect(t).toMatch(/^Nhân vật: Nam, Màu da: Nâu, Tóc ngắn dựng/);
  expect(t).toContain('Giày dép: Bốt');
  expect(t).toContain('Nón: Mũ phớt');
  await evidence(page, 'TC-177', 2);
});
