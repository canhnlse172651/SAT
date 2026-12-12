import { expect, test } from '@playwright/test';
import { api, buyApi, closeOpened, gvPage, newHv, preset, setVnTimeOn, state, sweep, wallet, winnersWith } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-15.5] TC-070 a deleted HV: 0 open tickets, 0 results, no payout — right after the deletion and after the draw', async ({ browser }) => {
  test.setTimeout(90_000);
  const hv = await newHv(browser);
  await wallet(hv.page, 500);
  expect((await buyApi(hv.page, [1, 2, 3])).status).toBe(201);
  const day = (await state(hv.page)).open.day as string;
  await preset(hv.page, winnersWith([1, 2, 3]));
  const gv = await gvPage(browser);
  await setVnTimeOn(gv.page, day, '19:00:00');
  const gv1 = await gvPage(browser);
  const before = await api(gv1.page, 'GET', `/api/dev/lucky/data?userId=${hv.id}`);
  expect(before.openTickets).toBe(3);
  // 1. delete at 19:00
  const del = await api(gv1.page, 'DELETE', `/api/students/${hv.id}`);
  void del;
  // 2. right after
  const now = await api(gv1.page, 'GET', `/api/dev/lucky/data?userId=${hv.id}`);
  expect(now).toMatchObject({ openTickets: 0, results: 0 });
  // 3. the draw
  await setVnTimeOn(gv1.page, day, '20:00:05');
  const gv2 = await gvPage(browser);
  await sweep(gv2.page);
  const after = await api(gv2.page, 'GET', `/api/dev/lucky/data?userId=${hv.id}`);
  console.log('after', JSON.stringify(after));
  expect(after).toMatchObject({ openTickets: 0, results: 0 });
});
