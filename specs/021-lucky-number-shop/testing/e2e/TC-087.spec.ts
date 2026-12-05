import { expect, test } from '@playwright/test';
import { api, balanceOf, buyApi, closeOpened, newHv, reqId, setVnTime, state, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-7.6] TC-087 only a recorded purchase counts for the mission: not a refusal, not a replay', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser);
  await wallet(page, 300);
  await setVnTime(page, '15:00:00');
  await api(page, 'POST', '/api/dev/missions', { ids: ['topic', 'lucky', 'run-1'], progress: [0, 0, 0] });
  const lucky = async () => (await api(page, 'GET', '/api/missions/today')).missions[1];
  const day = (await state(page)).open.day as string;
  // 1. not enough xu
  await wallet(page, 50);
  const r1 = await buyApi(page, [1, 2, 3], reqId(), day);
  expect(r1.status).toBe(409);
  expect(await lucky()).toMatchObject({ id: 'lucky', progress: 0 });
  // 2. W(300), one number with request id R
  await wallet(page, 300);
  const R = reqId();
  const r2 = await buyApi(page, [7], R, day);
  expect(r2.status).toBe(201);
  const m2 = await lucky();
  expect(m2).toMatchObject({ id: 'lucky', progress: 1, state: 'done' });
  // 3. the same request twice more
  for (let k = 0; k < 2; k++) {
    const again = await buyApi(page, [7], R, day);
    expect(again.status).toBeLessThan(300);
    expect(again.body.tickets).toEqual([7]);
  }
  expect(await balanceOf(page)).toBe(200);
  expect(await lucky()).toEqual(m2);
});
