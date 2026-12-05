import { expect, test } from '@playwright/test';
import { api, call, closeOpened, gvPage, newHv, preset, today } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-14.4] TC-073 locked HV: 401 locked, nothing new; unlocked the same day: signs in and claims +30 xu', async ({ browser }) => {
  test.setTimeout(120_000);
  const hv = await newHv(browser);
  const t = await preset(hv.page, ['bridge', 'temple', 'run-1'], [1, 0, 0]);
  const gv = await gvPage(browser);
  // 1. the GV locks the HV
  const lock = await call(gv.page, 'POST', `/api/students/${hv.id}/lock`);
  console.log('lock', lock.status, JSON.stringify(lock.body).slice(0, 200));
  expect(lock.status).toBeLessThan(300);
  // 2. the HV calls the API
  const r1 = await call(hv.page, 'GET', '/api/missions/today');
  expect(r1.status).toBe(401);
  expect(r1.body.error.details?.reason).toBe('locked');
  const r2 = await call(hv.page, 'POST', '/api/missions/claims', { day: t.day, slot: 'easy' });
  expect(r2.status).toBe(401);
  // 3. unlocked the same day, the HV signs in again and claims
  expect((await call(gv.page, 'POST', `/api/students/${hv.id}/unlock`)).status).toBeLessThan(300);
  await api(hv.page, 'POST', '/api/dev/session', { role: 'HV', userId: hv.id }, 201);
  const t2 = await today(hv.page);
  expect(t2.missions[0]).toMatchObject({ id: 'bridge', state: 'done' });
  const c = await call(hv.page, 'POST', '/api/missions/claims', { day: t.day, slot: 'easy' });
  expect(c.status).toBe(200);
  expect(c.body).toMatchObject({ result: 'claimed', amount: 30 });
});
