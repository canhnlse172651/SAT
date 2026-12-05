import { expect, test } from '@playwright/test';
import { buyApi, call, closeOpened, drawNow, hvOf, newWorkspace, seedHv, state, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-15.3] TC-068 another HV\'s / workspace\'s result, a malformed or missing day: the same 404', async ({ browser }) => {
  test.setTimeout(90_000);
  // workspace B: an HV with a result on day D
  const b = await newWorkspace(browser);
  const hb = await hvOf(browser, b.page);
  await wallet(hb.page, 500);
  expect((await buyApi(hb.page, [9])).status).toBe(201);
  const d = (await state(hb.page)).open.day as string;
  await drawNow(hb.page, d);
  expect((await state(hb.page)).unseen?.day).toBe(d);
  // hv2 has no result on day D
  const { page } = await seedHv(browser, 2);
  const rs = [
    await call(page, 'POST', `/api/lucky/results/${d}/seen`),
    await call(page, 'POST', '/api/lucky/results/abc/seen'),
    await call(page, 'POST', '/api/lucky/results/2099-01-01/seen'),
  ];
  for (const r of rs) expect(r.status, JSON.stringify(r.body)).toBe(404);
  expect(new Set(rs.map((r) => `${r.body.error.code}|${r.body.error.message}`)).size).toBe(1);
  // B's result is still unseen for its HV
  expect((await state(hb.page)).unseen?.day).toBe(d);
});
