import { expect, test } from '@playwright/test';
import { api, buyApi, call, closeOpened, evidence, gvPage, latest, newHv, openLucky, preset, setVnTimeOn, state, sweep, wallet, winnersWith } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-15.4] TC-069 a locked HV\'s tickets are still drawn and paid', async ({ browser }) => {
  test.setTimeout(120_000);
  const hv = await newHv(browser);
  await wallet(hv.page, 500);
  expect((await buyApi(hv.page, [1, 2, 3, 4, 5])).status).toBe(201);
  const day = (await state(hv.page)).open.day as string;
  await preset(hv.page, winnersWith([3], [1, 2, 4, 5]));
  // 1. the GV locks the HV at 19:00
  const gv = await gvPage(browser);
  await setVnTimeOn(gv.page, day, '19:00:00');
  const gv1 = await gvPage(browser);
  // precondition: the activation e-mail is no longer in flight (status 'sending' → 'active' / 'failed'; T11 offers 'Khóa' then)
  await expect.poll(async () => (await api(gv1.page, 'GET', `/api/students/${hv.id}`)).status, { timeout: 30_000 }).not.toBe('sending');
  await api(gv1.page, 'POST', `/api/students/${hv.id}/lock`);
  expect((await call(hv.page, 'GET', '/api/lucky')).status).toBe(401);
  // 2. 20:00:05 → a pass
  await setVnTimeOn(gv1.page, day, '20:00:05');
  const gv2 = await gvPage(browser);
  await sweep(gv2.page);
  const data = await api(gv2.page, 'GET', `/api/dev/lucky/data?userId=${hv.id}`);
  expect(data.openTickets).toBe(0);
  expect(data.results).toBe(1);
  // 3. unlock → the HV opens S28
  await api(gv2.page, 'POST', `/api/students/${hv.id}/unlock`);
  await api(hv.page, 'POST', '/api/dev/session', { role: 'HV', userId: hv.id }, 201);
  await openLucky(hv.page);
  await expect(hv.page.getByText('Số dư: 1.000 xu', { exact: true })).toBeVisible();
  await expect(latest(hv.page).getByText('Bạn trúng 1 số: +1.000 xu', { exact: true })).toBeVisible();
  await evidence(hv.page, 'TC-069');
});
