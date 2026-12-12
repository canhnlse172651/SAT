import { expect, test } from '@playwright/test';
import { buyApi, call, closeOpened, seedHv, state, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-15.1] TC-066 only the HV\'s own tickets; nothing tells how many / which HVs bought or won a number', async ({ browser }) => {
  test.setTimeout(60_000);
  const hv1 = await seedHv(browser, 1);
  const hv2 = await seedHv(browser, 2);
  for (const h of [hv1, hv2]) await wallet(h.page, 1000);
  const day = (await state(hv2.page)).open.day as string;
  const own2 = (await state(hv2.page)).open.tickets as number[];
  expect((await buyApi(hv1.page, [38, 61], undefined, day)).status).toBe(201);
  if (!own2.includes(38)) expect((await buyApi(hv2.page, [38], undefined, day)).status).toBe(201);
  const s = await call(hv2.page, 'GET', '/api/lucky');
  const h = await call(hv2.page, 'GET', '/api/lucky/history');
  expect(s.body.open.tickets).not.toContain(61);
  const text = JSON.stringify([s.body, h.body]);
  expect(text).not.toContain(hv1.id);
  const keys = new Set<string>();
  const walk = (o: unknown) => { if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { keys.add(k); walk(v); } };
  walk([s.body, h.body]);
  console.log('keys', [...keys].join(','));
  for (const k of keys) expect(k).not.toMatch(/buyer|holder|players|count|userId|users|others/i);
});
