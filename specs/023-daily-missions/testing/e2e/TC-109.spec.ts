import { expect, test } from '@playwright/test';
import { api, balanceOf, call, closeOpened, mission, newHv, preset, reqId, wallet } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-3.8] [023:AC-3.3] TC-109 "lucky": 11 numbers refused → 0/1; 2 numbers → 1/1 done, 100 xu left; the same request again changes nothing', async ({ browser }) => {
  const { page } = await newHv(browser);
  await wallet(page, 300, 0);
  await preset(page, ['topic@nha-hang', 'lucky', 'run-1']);
  // 1. the open draw
  const l = await api(page, 'GET', '/api/lucky');
  const day = l.open.day;
  // 2. 11 numbers
  const bad = await call(page, 'POST', '/api/lucky/tickets', { day, numbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], requestId: reqId() });
  expect(bad.status).toBe(400);
  expect(await mission(page, 'lucky')).toMatchObject({ progress: 0, state: 'doing' });
  // 3. 2 numbers
  const id = reqId();
  const ok = await call(page, 'POST', '/api/lucky/tickets', { day, numbers: [8, 38], requestId: id });
  expect(ok.status, JSON.stringify(ok.body)).toBeLessThan(300);
  expect(await mission(page, 'lucky')).toMatchObject({ progress: 1, target: 1, state: 'done' });
  expect(await balanceOf(page)).toBe(100);
  // 4. the same request again
  const again = await call(page, 'POST', '/api/lucky/tickets', { day, numbers: [8, 38], requestId: id });
  console.log(again.status, JSON.stringify(again.body).slice(0, 300));
  expect(again.status).toBeLessThan(300);
  expect(await balanceOf(page)).toBe(100);
  expect(await mission(page, 'lucky')).toMatchObject({ progress: 1, state: 'done' });
});
