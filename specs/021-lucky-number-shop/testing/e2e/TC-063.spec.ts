import { expect, test } from '@playwright/test';
import { addDays, buyApi, call, closeOpened, evidence, newHv, openLucky, reqId, state, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-13.4] TC-063 no way to cancel, change or refund a ticket, to buy for another draw or to change price / payout', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser);
  await wallet(page, 1000);
  expect((await buyApi(page, [1, 2])).status).toBe(201);
  await openLucky(page);
  // 1. no such button on S28
  const names = await page.getByRole('button').evaluateAll((bs) => bs.map((b) => (b.getAttribute('aria-label') ?? (b as HTMLElement).innerText).trim()));
  console.log('buttons', names.filter((n) => !/^Số \d+/.test(n)).join(' | '));
  expect(names.some((n) => /hủy vé|đổi|hoàn|trả lại|chuyển/i.test(n))).toBe(false);
  await evidence(page, 'TC-063');
  const before = await state(page);
  // 2. the API
  const del = await call(page, 'DELETE', '/api/lucky/tickets');
  expect(del.status).toBe(404);
  const later = await call(page, 'POST', '/api/lucky/tickets', { day: addDays(before.open.day, 1), numbers: [3], requestId: reqId() });
  console.log('day after', later.status, JSON.stringify(later.body));
  expect([400, 404, 409]).toContain(later.status);
  for (const extra of [{ price: 1 }, { payout: 100000 }]) {
    const r = await call(page, 'POST', '/api/lucky/tickets', { day: before.open.day, numbers: [4], requestId: reqId(), ...extra });
    expect(r.status).toBe(400);
    expect(r.body.error.code).toBe('VALIDATION_ERROR');
  }
  const after = await state(page);
  expect(after.balance).toBe(before.balance);
  expect(after.open.tickets).toEqual(before.open.tickets);
});
