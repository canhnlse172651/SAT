/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { api, closeOpened, evidence, isolatedHv, S24 } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-18.4] TC-083 giá do GV đặt không đổi hạng "Cao cấp" và thứ tự kệ', async ({ browser }) => {
  test.setTimeout(120_000);
  // workspace riêng: đổi giá không ảnh hưởng ca khác
  const h = await isolatedHv(browser);
  const prices = await api(h.gvPage, 'GET', '/api/store/prices');
  const list = (prices.items ?? prices) as any[];
  for (const [id, price] of [['accessory:backpack', 10_000], ['hat:crown', 10]] as const) {
    const row = list.find((r) => r.id === id || r.itemId === id);
    await api(h.gvPage, 'PUT', `/api/store/prices/${id}`, { price, expectedVersion: row.version });
  }
  const page = h.page;
  await api(page, 'PUT', '/api/me/figure', STARTER_FIGURES.female);
  await page.goto(S24);
  const shelf = page.getByRole('list', { name: 'Kệ trưng bày' });
  const group = (g: string) => page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: g }).click();
  await group('Phụ kiện');
  let labels = await shelf.getByRole('button').evaluateAll((bs) => bs.map((b) => b.getAttribute('aria-label') ?? ''));
  const ba = labels.findIndex((l) => l.startsWith('Ba lô,'));
  expect(labels[ba]).toBe('Ba lô, 10.000 xu, Chung');
  expect(ba).toBeLessThan(labels.findIndex((l) => l.endsWith('Cao cấp')));
  await evidence(page, 'TC-083', 1);
  await group('Nón');
  labels = await shelf.getByRole('button').evaluateAll((bs) => bs.map((b) => b.getAttribute('aria-label') ?? ''));
  const vm = labels.findIndex((l) => l.startsWith('Vương miện,'));
  expect(labels[vm]).toBe('Vương miện, 10 xu, Nữ, Cao cấp');
  for (const l of labels.slice(0, vm)) expect(l.endsWith('Cao cấp') && l !== labels[vm] ? 'premium before' : 'ok').toBe('ok');
  expect(labels.slice(vm).every((l) => l.endsWith('Cao cấp'))).toBe(true);
  expect(labels.slice(0, vm).some((l) => !l.endsWith('Cao cấp'))).toBe(true);
  await evidence(page, 'TC-083', 2);
});
