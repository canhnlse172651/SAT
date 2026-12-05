import { expect, test } from '@playwright/test';
import { call, closeOpened, newWorkspace, priceRow } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-14.6] TC-132 hai PUT cùng món cùng expectedVersion 0: một 200, một 409 CONFLICT', async ({ browser }) => {
  const { page } = await newWorkspace(browser);
  expect((await priceRow(page, 'hat:crown')).version).toBe(0);
  const rs = await Promise.all([2500, 3000].map((price) => call(page, 'PUT', '/api/store/prices/hat:crown', { price, expectedVersion: 0 })));
  console.log(rs.map((r) => `${r.status} ${JSON.stringify(r.body)}`).join('\n'));
  expect(rs.map((r) => r.status).sort()).toEqual([200, 409]);
  const c = rs.find((r) => r.status === 409)!;
  expect(c.body.error.code).toBe('CONFLICT');
  expect(typeof c.body.error.details.currentVersion).toBe('number');
  expect(typeof c.body.error.details.updatedAt).toBe('string');
});
