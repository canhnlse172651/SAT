import { expect, test } from '@playwright/test';
import { call, closeOpened, gv } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-1.4] TC-005 API trò chơi / Cửa hàng trả 404 cho GV', async ({ browser }) => {
  const { page } = await gv(browser);
  const reqs: [string, string, unknown?][] = [
    ['GET', '/api/game'],
    ['GET', '/api/game/transactions'],
    ['POST', '/api/game/runs', { mode: '3d', level: 1, sound: true }],
    ['GET', '/api/store'],
    ['POST', '/api/store/purchases', { itemId: 'hat:cap', price: 150, requestId: crypto.randomUUID() }],
  ];
  for (const [m, p, d] of reqs) {
    const r = await call(page, m, p, d);
    expect(r.status, `${m} ${p}`).toBe(404);
    expect(r.body.error.code).toBe('NOT_FOUND');
    expect(Object.keys(r.body)).toEqual(['error']);
    expect(JSON.stringify(r.body)).not.toMatch(/balance|items|wallet/);
  }
});
