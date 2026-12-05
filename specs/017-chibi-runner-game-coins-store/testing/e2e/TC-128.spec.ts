import { expect, test } from '@playwright/test';
import { call, closeOpened, newWorkspace, priceRow } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-14.4] TC-128 PUT giá 10 và 100.000 (biên hợp lệ)', async ({ browser }) => {
  const { page } = await newWorkspace(browser);
  for (const price of [10, 100000]) {
    const row = await priceRow(page, 'hat:cap');
    const r = await call(page, 'PUT', '/api/store/prices/hat:cap', { price, expectedVersion: row.version });
    expect(r.status, JSON.stringify(r.body)).toBe(200);
    expect((await priceRow(page, 'hat:cap')).price).toBe(price);
  }
});
