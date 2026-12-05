import { expect, test, type Page } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { api, closeOpened, evidence, hvOf, newWorkspace, rid, S24, T28, wallet } from './helpers';

test.afterAll(closeOpened);

async function crownLabel(page: Page) {
  await page.goto(S24);
  await page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: 'Nữ' }).click();
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Nón' }).click();
  return page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: /^Vương miện,/ }).getAttribute('aria-label');
}
const snap = async (page: Page) => ({ game: await api(page, 'GET', '/api/game'), tx: await api(page, 'GET', '/api/game/transactions'), owned: (await api(page, 'GET', '/api/store')).items.filter((i: { owned: boolean }) => i.owned).map((i: { id: string }) => i.id) });

test('[017:AC-16.2] TC-141 đổi giá chỉ áp dụng cho lần mua sau, chỉ trong workspace của GV', async ({ browser }) => {
  test.setTimeout(120_000);
  const a = await newWorkspace(browser);
  const b = await newWorkspace(browser);
  const hv1 = await hvOf(browser, a.page);
  const hv2 = await hvOf(browser, a.page);
  const hb = await hvOf(browser, b.page);
  for (const h of [hv1, hv2, hb]) await api(h.page, 'PUT', '/api/me/figure', { ...STARTER_FIGURES.female });
  await wallet(hv1.page, { balance: 2500 });
  await api(hv1.page, 'POST', '/api/store/purchases', { itemId: 'hat:crown', price: 2000, requestId: rid() });
  await wallet(hv2.page, { balance: 1000 });
  const before = [await snap(hv1.page), await snap(hv2.page), await snap(hb.page)];
  // 1. GV A đặt 3.000 trên T28
  await a.page.goto(T28);
  await a.page.getByRole('textbox', { name: 'Giá (xu) của Vương miện' }).fill('3000');
  await a.page.getByRole('button', { name: 'Lưu giá Vương miện' }).click();
  await expect(a.page.getByText('Đã lưu giá Vương miện: 3.000 xu.')).toBeVisible();
  // 2 – 3.
  expect(await crownLabel(hv1.page)).toBe('Vương miện, Đã sở hữu, Nữ, Cao cấp');
  expect(await crownLabel(hv2.page)).toBe('Vương miện, 3.000 xu, Nữ, Cao cấp');
  await evidence(hv2.page, 'TC-141', 1);
  expect(await crownLabel(hb.page)).toBe('Vương miện, 2.000 xu, Nữ, Cao cấp');
  await evidence(hb.page, 'TC-141', 2);
  expect([await snap(hv1.page), await snap(hv2.page), await snap(hb.page)]).toEqual(before);
  // hv1 vẫn thấy giá mới trong dữ liệu Cửa hàng (món đã sở hữu)
  expect((await api(hv1.page, 'GET', '/api/store')).items.find((i: { id: string }) => i.id === 'hat:crown').price).toBe(3000);
});
