import { expect, test } from '@playwright/test';
import { STORE_ITEMS } from '../../../../packages/shared/src/store';
import { api, closeOpened, gv } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-14.1] TC-194 GET /api/store/prices: 34 món theo thứ tự, 6 món Nam mới giá mặc định, custom false', async ({ browser }) => {
  const { page } = await gv(browser); // Cô Lan
  const items = (await api(page, 'GET', '/api/store/prices')).items as { id: string; price: number; defaultPrice: number; custom: boolean }[];
  expect(items.map((i) => i.id)).toEqual(STORE_ITEMS.map((i) => i.id));
  for (const [id, p] of [['hat:fedora', 300], ['top:vest', 400], ['top:jersey', 250], ['outfit:aoDaiNam', 5000], ['accessory:tie', 200], ['shoes:cleats', 250]] as const) {
    const r = items.find((i) => i.id === id)!;
    expect([r.price, r.defaultPrice, r.custom], id).toEqual([p, p, false]);
  }
});
