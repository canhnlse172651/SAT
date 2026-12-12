import { expect, test } from '@playwright/test';
import { call, closeOpened, gv, NOT_FOUND_TEXT } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-15.3] TC-136 GV: không có API thêm / xóa / đổi tên món, tặng xu, người sở hữu; GET /api/store → 404', async ({ browser }) => {
  const { page } = await gv(browser);
  // routes that do not exist: "không có" (404, no data); GET /api/store exists for HV only: 404 like A05
  for (const [m, p, b] of [
    ['POST', '/api/store/items', { name: 'Món mới', price: 100 }],
    ['DELETE', '/api/store/items/hat:crown', undefined],
    ['PUT', '/api/store/items/hat:crown', { name: 'Đổi tên' }],
    ['POST', '/api/store/grants', { userId: '6b11419a21a606251bda3364', amount: 100 }],
    ['GET', '/api/store/owners', undefined],
  ] as [string, string, unknown][]) {
    const r = await call(page, m, p, b);
    console.log(m, p, r.status, JSON.stringify(r.body));
    expect(r.status, p).toBe(404);
    expect(Object.keys(r.body)).toEqual(['error']);
  }
  const s = await call(page, 'GET', '/api/store');
  console.log('GET /api/store', s.status, JSON.stringify(s.body));
  expect(s.status).toBe(404);
  expect(s.body.error.code).toBe('NOT_FOUND');
  expect(s.body.error.message).toBe(NOT_FOUND_TEXT);
});
