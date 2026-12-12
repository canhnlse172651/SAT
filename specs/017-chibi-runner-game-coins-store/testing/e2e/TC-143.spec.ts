import { expect, test } from '@playwright/test';
import { api, closeOpened, newHv, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-20.2] TC-143 GET /api/store: 34 món theo thứ tự §7, 26 thường + 8 cao cấp, giá mặc định', async ({ browser }) => {
  const { page } = await newHv(browser);
  await wallet(page, { owned: ['shoes:leather'] });
  const items = (await api(page, 'GET', '/api/store')).items as { id: string; owned: boolean; tier: string; price: number }[];
  expect(items.map((i) => i.id)).toEqual([
    'hat:cap', 'hat:beanie', 'hat:bow', 'hat:witch', 'hat:fedora', 'hat:crown', 'hat:nonLa',
    'top:shirt', 'top:hoodie', 'top:sweater', 'top:jacket', 'top:vest', 'top:jersey',
    'bottom:pants', 'bottom:overalls', 'bottom:skirt', 'bottom:flare',
    'outfit:dollDress', 'outfit:aoDai', 'outfit:aoDaiNam',
    'accessory:glasses', 'accessory:backpack', 'accessory:cape', 'accessory:wand', 'accessory:wings', 'accessory:tie', 'accessory:flag', 'accessory:sword', 'accessory:diploma',
    'shoes:sandals', 'shoes:slippers', 'shoes:leather', 'shoes:boots', 'shoes:cleats',
  ]);
  expect(items.filter((i) => i.owned).map((i) => i.id)).toEqual(['shoes:leather']);
  expect(items.filter((i) => i.tier === 'regular').length).toBe(26);
  expect(items.filter((i) => i.tier === 'premium').length).toBe(8);
  const price = (id: string) => items.find((i) => i.id === id)!.price;
  expect([price('hat:fedora'), price('top:vest'), price('top:jersey'), price('accessory:tie'), price('shoes:cleats'), price('outfit:aoDaiNam')]).toEqual([300, 400, 250, 200, 250, 5000]);
});
