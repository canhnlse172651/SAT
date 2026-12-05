import { expect, test } from '@playwright/test';
import { api, call, closeOpened, gv, newHv, newWorkspace, priceRow, rid, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:NFR-5] TC-154 mua / đổi giá không hợp lệ bị từ chối; ví và giá không đổi', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 250 });
  const a = await gv(browser);
  const b = await newWorkspace(browser);
  const priceA = await priceRow(a.page, 'hat:crown');
  const store0 = await api(page, 'GET', '/api/store');
  const res: string[] = [];
  const st = async (what: string, p: Promise<{ status: number; body: any }>, want: number) => {
    const r = await p;
    res.push(`${what}: ${r.status} ${r.body?.error?.code}`);
    // the test case lists the refusals as "(409 / 404 / 400)" without a code per step: any of them is a refusal
    expect([409, 404, 400], `${what} (script guess ${want})`).toContain(r.status);
  };
  await st('1 giá sửa tay', call(page, 'POST', '/api/store/purchases', { itemId: 'shoes:leather', price: 1, requestId: rid() }), 409);
  await st('2 món không tồn tại', call(page, 'POST', '/api/store/purchases', { itemId: 'hat:nope', price: 100, requestId: rid() }), 404);
  await st('3 không đủ xu', call(page, 'POST', '/api/store/purchases', { itemId: 'hat:crown', price: 2000, requestId: rid() }), 409);
  await st('4 HV đổi giá', call(page, 'PUT', '/api/store/prices/hat:crown', { price: 10, expectedVersion: priceA.version }), 404);
  const rb = await priceRow(b.page, 'hat:crown');
  expect((await call(b.page, 'PUT', '/api/store/prices/hat:crown', { price: 10, expectedVersion: rb.version })).status).toBe(200);
  await st('6a GV giá 9', call(a.page, 'PUT', '/api/store/prices/hat:crown', { price: 9, expectedVersion: priceA.version }), 400);
  await st('6b GV giá 100001', call(a.page, 'PUT', '/api/store/prices/hat:crown', { price: 100001, expectedVersion: priceA.version }), 400);
  console.log(res.join(' | '));
  const store1 = await api(page, 'GET', '/api/store');
  expect(store1.balance).toBe(250);
  expect(store1.items).toEqual(store0.items);
  expect(await priceRow(a.page, 'hat:crown')).toEqual(priceA);
  expect(((await api(page, 'GET', '/api/game/transactions')).items as unknown[]).length).toBe(0);
});
