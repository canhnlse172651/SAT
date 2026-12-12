import { expect, test } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { api, closeOpened, evidence, newHv, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-21.1] TC-183 danh sách món bằng bàn phím: thứ tự = data-shelf, tên đọc được, Enter / Space như chạm', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 2322, owned: ['hat:beanie'] });
  await api(page, 'PUT', '/api/me/figure', STARTER_FIGURES.female);
  await page.goto(S24);
  const booth = page.locator('[data-booth]');
  await expect(booth).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
  const shelf = page.getByRole('list', { name: 'Kệ trưng bày' });
  const labels = await shelf.getByRole('button').evaluateAll((bs) => bs.map((b) => b.getAttribute('aria-label') ?? ''));
  const ids = await shelf.getByRole('button').evaluateAll((bs) => bs.map((b) => b.closest('[data-item]')?.getAttribute('data-item') ?? b.querySelector('[data-spot]')?.getAttribute('data-spot') ?? ''));
  console.log(labels.join(' | '), '|| shelf', await booth.getAttribute('data-shelf'));
  expect(ids.join(',')).toBe(((await booth.getAttribute('data-shelf')) ?? '').split(/[ ,]+/).filter(Boolean).join(','));
  expect(labels).toContain('Vương miện, 2.000 xu, Nữ, Cao cấp');
  expect(labels).toContain('Mũ len, Đã sở hữu, Chung');
  // Tab tới danh sách, mũi tên, Enter
  let name = '';
  for (let k = 0; k < 30 && !name.includes(' xu, ') && !name.includes('Đã sở hữu'); k++) {
    await page.keyboard.press('Tab');
    name = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? '');
  }
  for (let k = 0; k < 10 && !name.startsWith('Vương miện,'); k++) {
    await page.keyboard.press('ArrowRight');
    name = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? '');
  }
  expect(name).toBe('Vương miện, 2.000 xu, Nữ, Cao cấp');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Vương miện' })).toBeVisible();
  expect(await booth.getAttribute('data-tryon')).toContain('Nón: Vương miện');
  for (let k = 0; k < 10 && !name.startsWith('Nón lá,'); k++) {
    await page.keyboard.press('ArrowRight');
    name = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? '');
  }
  await page.keyboard.press('Space');
  await expect(page.getByRole('heading', { name: 'Nón lá' })).toBeVisible();
  expect(await booth.getAttribute('data-tryon')).toContain('Nón: Nón lá');
  await evidence(page, 'TC-183');
});
