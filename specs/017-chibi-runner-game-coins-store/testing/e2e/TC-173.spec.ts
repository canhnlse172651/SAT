import { expect, test } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { api, closeOpened, evidence, newHv, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-18.3] TC-173 kệ theo giới tính × nhóm', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 500 });
  await api(page, 'PUT', '/api/me/figure', { ...STARTER_FIGURES.male, skin: 'brown', hair: 'spiky' });
  await page.goto(S24);
  const shelf = page.getByRole('list', { name: 'Kệ trưng bày' });
  const names = async () => (await shelf.getByRole('button').evaluateAll((bs) => bs.map((b) => b.getAttribute('aria-label') ?? ''))).map((l) => l.split(', ')[0]);
  const pick = (r: string, v: string) => page.getByRole('radiogroup', { name: r }).getByRole('radio', { name: v }).click();
  await expect(page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: 'Nam' })).toHaveAttribute('aria-checked', 'true', { timeout: 20_000 });
  expect(await names()).toEqual(['Mũ lưỡi trai', 'Mũ len', 'Mũ phù thủy', 'Mũ phớt', 'Nón lá']);
  await evidence(page, 'TC-173', 1);
  await pick('Giới tính', 'Nữ');
  expect(await names()).toEqual(['Mũ lưỡi trai', 'Mũ len', 'Nơ cài tóc', 'Mũ phù thủy', 'Vương miện', 'Nón lá']);
  await pick('Giới tính', 'Chung');
  expect(await names()).toEqual(['Mũ lưỡi trai', 'Mũ len', 'Mũ phù thủy', 'Nón lá']);
  await pick('Giới tính', 'Nam');
  await pick('Nhóm', 'Quần / Váy');
  expect(await names()).toEqual(['Quần dài', 'Quần yếm']);
  await evidence(page, 'TC-173', 4);
});
