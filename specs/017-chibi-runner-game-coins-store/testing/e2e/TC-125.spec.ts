import { expect, test } from '@playwright/test';
import { api, closeOpened, gv, newWorkspace, priceRow, setPrice } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-14.2] TC-125 giá theo workspace: mặc định, đặt 3.000, đặt lại bằng mặc định, workspace B không đổi', async ({ browser }) => {
  const a = await gv(browser); // workspace A = Cô Lan
  const b = await newWorkspace(browser);
  const list = (await api(a.page, 'GET', '/api/store/prices')).items as { id: string; price: number; defaultPrice: number; custom?: boolean }[];
  console.log('rows', list.length);
  // QA 2026-12-04: đúng 34 dòng (danh mục V26-33)
  expect(list.length, 'số dòng').toBe(34);
  expect(new Set(list.map((r) => r.id)).size).toBe(list.length);
  for (const r of list) if (!r.custom) expect(r.price, r.id).toBe(r.defaultPrice);
  expect((await priceRow(a.page, 'hat:crown')).price).toBe(2000);
  await setPrice(a.page, 'hat:crown', 3000);
  expect((await priceRow(a.page, 'hat:crown')).price).toBe(3000);
  await setPrice(a.page, 'hat:crown', 2000);
  const back = await priceRow(a.page, 'hat:crown');
  expect(back.price).toBe(2000);
  expect(back.custom).toBe(false);
  expect((await priceRow(b.page, 'hat:crown')).price).toBe(2000);
});
