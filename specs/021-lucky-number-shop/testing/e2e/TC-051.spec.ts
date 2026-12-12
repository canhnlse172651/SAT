import { expect, test } from '@playwright/test';
import { api, buyApi, call, closeOpened, coinHistory, evidence, gvPage, newHv, openMap, preset, setVnTimeOn, state, sweep, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-11.2] TC-051 winnings are credited while the HV is signed out: one "Trúng số may mắn (3 số)" +3.000 xu', async ({ browser }) => {
  test.setTimeout(120_000);
  const hv = await newHv(browser);
  await wallet(hv.page, 500);
  expect((await buyApi(hv.page, [1, 2, 3])).status).toBe(201);
  await preset(hv.page, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  const day = (await state(hv.page)).open.day as string;
  // 1. sign out
  expect((await call(hv.page, 'POST', '/api/auth/logout')).status).toBeLessThan(300);
  expect((await call(hv.page, 'GET', '/api/lucky')).status).toBe(401);
  // 2. the draw (driven from a GV session: the clock first, then a fresh GV session — the old one expires after 8 h)
  const gv = await gvPage(browser);
  await setVnTimeOn(gv.page, day, '20:00:05');
  const gv2 = await gvPage(browser);
  await sweep(gv2.page);
  // 3. sign in again → S26 → "Lịch sử xu"
  await api(hv.page, 'POST', '/api/dev/session', { role: 'HV', userId: hv.id }, 201);
  await openMap(hv.page);
  await expect(hv.page.locator('.village-bar__balance')).toHaveText('3.200 xu');
  const { rows } = await coinHistory(hv.page);
  const won = rows.filter((r) => r.label.startsWith('Trúng số may mắn'));
  expect(won).toHaveLength(1);
  expect(won[0]!.label).toBe('Trúng số may mắn (3 số)');
  expect(won[0]!.amount).toBe('+3.000 xu');
  await evidence(hv.page, 'TC-051');
});
