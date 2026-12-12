import { expect, test } from '@playwright/test';
import { buyApi, buyButton, call, cell, closeOpened, confirmBox, evidence, newHv, openLucky, reqId, state, wallet } from './helpers';

test.afterEach(closeOpened);

const buys = async (page: Parameters<typeof call>[0]) =>
  (await call(page, 'GET', '/api/game/transactions')).body.items.filter((x: { kind: string }) => x.kind === 'luckyBuy');

test('[021:AC-8.5] TC-040 the same confirmation sent many times / from two tabs is applied at most once', async ({ browser }) => {
  test.setTimeout(120_000);
  const a = await newHv(browser);
  await wallet(a.page, 1000);
  // 1. the same request 5 times
  const rid = reqId();
  const day = (await state(a.page)).open.day as string;
  const r1 = await Promise.all([0, 1, 2, 3, 4].map(() => buyApi(a.page, [20], rid, day)));
  for (const r of r1) expect(r.status, JSON.stringify(r.body)).toBe(201);
  let s = await state(a.page);
  expect(s.balance).toBe(900);
  expect(s.open.tickets).toEqual([20]);
  expect(await buys(a.page)).toHaveLength(1);
  // 2. two tabs at once: [1–6] and [5–9]
  const b = await a.ctx.newPage();
  const [x, y] = await Promise.all([buyApi(a.page, [1, 2, 3, 4, 5, 6], reqId(), day), buyApi(b, [5, 6, 7, 8, 9], reqId(), day)]);
  console.log('parallel', x.status, y.status, JSON.stringify(x.body).slice(0, 120), JSON.stringify(y.body).slice(0, 120));
  // each request gets the recorded result: success (201) or a REQ-8 refusal (4xx), never a system error (5xx)
  for (const r of [x, y]) {
    expect(r.status, JSON.stringify(r.body)).toBeLessThan(500);
    expect([201, 400, 404, 409]).toContain(r.status);
  }
  s = await state(a.page);
  expect(new Set(s.open.tickets).size).toBe(s.open.tickets.length);
  expect(s.open.tickets.length).toBeLessThanOrEqual(10);
  expect(s.balance).toBeGreaterThanOrEqual(0);
  expect(s.balance).toBe(1000 - 100 * s.open.tickets.length);
  // 3. "Xác nhận mua" twice in a row on the screen
  await openLucky(a.page);
  const before = (await state(a.page)).balance as number;
  await cell(a.page, 50).click();
  await buyButton(a.page).click();
  await confirmBox(a.page).getByRole('button', { name: 'Xác nhận mua' }).dblclick({ force: true }).catch(() => undefined);
  await expect(a.page.locator('.lucky-select__msg')).toContainText('Đã mua 1 số');
  await a.page.waitForTimeout(1000);
  s = await state(a.page);
  expect(s.balance).toBe(before - 100);
  expect(s.open.tickets.filter((n: number) => n === 50)).toHaveLength(1);
  await evidence(a.page, 'TC-040');
});
