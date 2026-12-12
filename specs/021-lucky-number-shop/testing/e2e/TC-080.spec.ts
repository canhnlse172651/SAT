import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { SPEC, addDays, call, closeOpened, reqId, seedHv, state, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:NFR-6] TC-080 every malformed / out-of-rule purchase is refused without changing wallet or tickets', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await seedHv(browser, 2);
  await wallet(page, 1000);
  const s0 = await state(page);
  const day = s0.open.day as string;
  const closed = s0.latest.day ?? addDays(day, -1);
  const bad: [string, unknown][] = [
    ['0', { day, numbers: [0], requestId: reqId() }],
    ['101', { day, numbers: [101], requestId: reqId() }],
    ['3.5', { day, numbers: [3.5], requestId: reqId() }],
    ['"a"', { day, numbers: ['a'], requestId: reqId() }],
    ['duplicates', { day, numbers: [5, 5], requestId: reqId() }],
    ['[]', { day, numbers: [], requestId: reqId() }],
    ['11 numbers', { day, numbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], requestId: reqId() }],
    ['closed day', { day: closed, numbers: [6], requestId: reqId() }],
    ['day not open', { day: addDays(day, 2), numbers: [6], requestId: reqId() }],
    ['price', { day, numbers: [6], requestId: reqId(), price: 1 }],
    ['payout', { day, numbers: [6], requestId: reqId(), payout: 99999 }],
    ['bad requestId', { day, numbers: [6], requestId: 'abc' }],
  ];
  const seen: string[] = [];
  for (const [what, body] of bad) {
    const r = await call(page, 'POST', '/api/lucky/tickets', body);
    seen.push(`${what}:${r.status}/${r.body?.error?.code}`);
    expect([400, 404, 409], what).toContain(r.status);
  }
  console.log(seen.join(' | '));
  const s1 = await state(page);
  expect(s1.balance).toBe(s0.balance);
  expect(s1.open.tickets).toEqual(s0.open.tickets);
  // 2. the plan keeps /api/dev/* out of production
  const plan = readFileSync(join(SPEC, '..', 'plan.md'), 'utf8');
  const devLine = plan.split('\n').find((l) => /dev\/lucky/.test(l)) ?? '';
  console.log('plan:', devLine.slice(0, 300));
  expect(plan).toMatch(/Dev \/ test only|dev \/ test only|never in production|không có ở production/i);
});
