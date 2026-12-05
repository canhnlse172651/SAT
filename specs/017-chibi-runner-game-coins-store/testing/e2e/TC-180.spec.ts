import { expect, test } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { api, closeOpened, newHv, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-20.2] TC-180 duyệt Nam và Nữ qua sáu nhóm: 34 món khác nhau, 8 Cao cấp, giá món mới', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 500 });
  await api(page, 'PUT', '/api/me/figure', STARTER_FIGURES.male);
  await page.goto(S24);
  const seen = new Map<string, string>();
  for (const gender of ['Nam', 'Nữ']) {
    await page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: gender }).click();
    for (const group of ['Nón', 'Áo', 'Quần / Váy', 'Bộ trang phục', 'Phụ kiện', 'Giày dép']) {
      await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: group }).click();
      await page.waitForTimeout(150);
      for (const l of await page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button').evaluateAll((bs) => bs.map((b) => b.getAttribute('aria-label') ?? '')))
        seen.set(l.split(', ')[0]!, l);
    }
  }
  console.log(seen.size, [...seen.values()].join(' | '));
  expect(seen.size).toBe(34);
  expect([...seen.values()].filter((l) => l.endsWith(', Cao cấp')).length).toBe(8);
  expect(seen.get('Mũ phớt')).toBe('Mũ phớt, 300 xu, Nam');
  expect(seen.get('Áo vest')).toBe('Áo vest, 400 xu, Nam');
  expect(seen.get('Áo đấu bóng đá')).toBe('Áo đấu bóng đá, 250 xu, Nam');
  expect(seen.get('Cà vạt')).toBe('Cà vạt, 200 xu, Nam');
  expect(seen.get('Giày đá bóng')).toBe('Giày đá bóng, 250 xu, Nam');
  expect(seen.get('Áo dài khăn đóng')).toBe('Áo dài khăn đóng, 5.000 xu, Nam, Cao cấp');
});
