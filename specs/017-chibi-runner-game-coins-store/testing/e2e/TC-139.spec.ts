import { expect, test } from '@playwright/test';
import { call, closeOpened, gv, newHv, newWorkspace, NOT_FOUND_TEXT, priceRow, setPrice } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-15.6] TC-139 HV, món không có trong danh mục → 404 giống hệt; GV B không đổi giá workspace A', async ({ browser }) => {
  const h = await newHv(browser);
  const a = await gv(browser);
  const b = await newWorkspace(browser);
  const before = await priceRow(a.page, 'hat:crown');
  const bodies: string[] = [];
  const seen: string[] = [];
  const check = async (r: { status: number; body: any }, what: string) => {
    seen.push(`${what}: ${r.status} ${JSON.stringify({ ...r.body?.error, requestId: undefined })}`);
    bodies.push(JSON.stringify({ status: r.status, ...r.body?.error, requestId: undefined }));
  };
  await check(await call(h.page, 'GET', '/api/store/prices'), 'HV GET');
  await check(await call(h.page, 'PUT', '/api/store/prices/hat:crown', { price: 3000, expectedVersion: before.version }), 'HV PUT');
  await check(await call(h.page, 'POST', '/api/store/prices/hat:crown/restore', { expectedVersion: before.version }), 'HV restore');
  await check(await call(a.page, 'PUT', '/api/store/prices/hat:NotAnItem', { price: 3000, expectedVersion: 0 }), 'hat:NotAnItem');
  await check(await call(a.page, 'PUT', '/api/store/prices/zzz', { price: 3000, expectedVersion: 0 }), 'zzz');
  console.log(seen.join(' | '));
  for (const x of bodies) expect(JSON.parse(x)).toEqual({ status: 404, code: 'NOT_FOUND', message: NOT_FOUND_TEXT });
  expect(new Set(bodies).size).toBe(1);
  await setPrice(b.page, 'hat:crown', 4000);
  expect((await priceRow(b.page, 'hat:crown')).price).toBe(4000);
  expect(await priceRow(a.page, 'hat:crown')).toEqual(before);
});
