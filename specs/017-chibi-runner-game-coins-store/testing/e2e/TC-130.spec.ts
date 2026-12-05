import { expect, test } from '@playwright/test';
import { call, closeOpened, newWorkspace, priceRow } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-14.5] TC-130 PUT giá 9, 100001, 12.5, "abc", null, thiếu → 400 VALIDATION_ERROR', async ({ browser }) => {
  const { page } = await newWorkspace(browser);
  const row = await priceRow(page, 'hat:crown');
  for (const body of [{ price: 9 }, { price: 100001 }, { price: 12.5 }, { price: 'abc' }, { price: null }, {}]) {
    const r = await call(page, 'PUT', '/api/store/prices/hat:crown', { ...body, expectedVersion: row.version });
    expect(r.status, JSON.stringify(body)).toBe(400);
    expect(r.body.error.code).toBe('VALIDATION_ERROR');
  }
  const after = await priceRow(page, 'hat:crown');
  expect(after.price).toBe(2000);
  expect(after.version).toBe(row.version);
});
