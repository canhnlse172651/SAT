import { expect, test } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { api, closeOpened, evidence, newHv, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-19.1] TC-079 mặc thử từng món trên nhân vật đã lưu', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 2322, owned: ['hat:beanie', 'top:hoodie', 'bottom:pants'] });
  await api(page, 'PUT', '/api/me/figure', { ...STARTER_FIGURES.female, hair: 'bun', hairColor: 'brown', hat: 'beanie', top: 'hoodie', bottom: 'pants' });
  await page.goto(S24);
  const booth = page.locator('[data-booth]');
  await expect(booth).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
  const shelf = page.getByRole('list', { name: 'Kệ trưng bày' });
  const group = (g: string) => page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: g }).click();
  const tryon = () => booth.getAttribute('data-tryon');
  // 1. Vương miện (chạm)
  await group('Nón');
  await shelf.getByRole('button', { name: /^Vương miện,/ }).click();
  await expect(shelf.getByRole('button', { name: /^Vương miện,/ })).toHaveAttribute('aria-pressed', 'true');
  let t = (await tryon())!;
  expect(t).toContain('Nón: Vương miện');
  expect(t).toContain('Áo: Áo hoodie');
  expect(t).toContain('Quần / Váy: Quần dài');
  await expect(page.getByRole('heading', { name: 'Vương miện' })).toBeVisible();
  await evidence(page, 'TC-079', 1);
  // 2. Áo dài Việt Nam
  await group('Bộ trang phục');
  await shelf.getByRole('button', { name: /^Áo dài Việt Nam,/ }).click();
  t = (await tryon())!;
  expect(t).toContain('Bộ trang phục: Áo dài Việt Nam');
  expect(t).not.toContain('Áo: Áo hoodie');
  expect(t).not.toContain('Quần / Váy');
  expect(t).not.toContain('Vương miện');
  expect(t).toContain('Nón: Mũ len');
  await evidence(page, 'TC-079', 2);
  // 3. Áo sơ mi bằng bàn phím
  await group('Áo');
  const items = shelf.getByRole('button');
  await items.first().focus();
  for (let k = 0; k < 10; k++) {
    const name = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? '');
    if (name.startsWith('Áo sơ mi,')) break;
    await page.keyboard.press('ArrowRight');
  }
  await page.keyboard.press('Enter');
  t = (await tryon())!;
  expect(t).toContain('Áo: Áo sơ mi');
  expect(t).toContain('Quần / Váy: Quần dài');
  expect(t).toContain('Nón: Mũ len');
  expect(t).not.toContain('Áo dài Việt Nam');
  // 4. Mũ len (đã sở hữu)
  await group('Nón');
  await shelf.getByRole('button', { name: /^Mũ len,/ }).click();
  await expect(shelf.getByRole('button', { name: /^Mũ len, Đã sở hữu/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Mặc trong Nhân vật của tôi' })).toBeVisible();
  await evidence(page, 'TC-079', 4);
});
