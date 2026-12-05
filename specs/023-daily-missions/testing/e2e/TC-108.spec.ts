import { expect, test } from '@playwright/test';
import { closeOpened, mission, newHv, offer, pray, preset, today, wallet } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-3.8] TC-108 "temple": 1 prayer → 1/2, a 2nd prayer → still 1/2, an offering of 10 → 2/2 done; "temple-pray" 1/1 on one prayer', async ({ browser }) => {
  const { page } = await newHv(browser);
  await wallet(page, 100, 0);
  await preset(page, ['topic@nha-hang', 'temple', 'run-1']);
  expect((await pray(page)).status).toBe(201);
  expect(await mission(page, 'temple')).toMatchObject({ progress: 1, target: 2, state: 'doing' });
  expect((await pray(page, 'Cầu cho gia đình bình an')).status).toBe(201);
  expect(await mission(page, 'temple')).toMatchObject({ progress: 1, state: 'doing' });
  const o1 = await offer(page, 10);
  expect(o1.status, JSON.stringify(o1.body)).toBeLessThan(300);
  const t1 = await today(page);
  expect(t1.missions[1]).toMatchObject({ id: 'temple', progress: 2, target: 2, state: 'done' });
  const o2 = await offer(page, 10);
  expect(o2.status).toBeLessThan(300);
  const t2 = await today(page);
  expect(t2.missions).toEqual(t1.missions);
  // run 2: a new HV with 5 xu gets "temple-pray"
  const b = await newHv(browser);
  await wallet(b.page, 5, 0);
  const t = await today(b.page);
  expect(t.missions[1].id).toBe('temple-pray');
  expect((await pray(b.page)).status).toBe(201);
  expect(await mission(b.page, 'temple-pray')).toMatchObject({ progress: 1, target: 1, state: 'done' });
});
