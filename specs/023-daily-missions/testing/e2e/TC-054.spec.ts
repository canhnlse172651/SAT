import { expect, test } from '@playwright/test';
import { api, claim, closeOpened, newHv, preset, wallet } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-11.2] TC-054 a mission reward at the runner\'s 300 xu cap is credited; "Hôm nay" stays 300/300', async ({ browser }) => {
  const { page } = await newHv(browser);
  await wallet(page, 0, 300);
  await preset(page, ['topic@khach-san', 'temple', 'run-1'], [0, 0, 1]);
  const r = await claim(page, 'hard');
  expect(r.status).toBe(200);
  expect(r.body).toMatchObject({ result: 'claimed', amount: 30, balance: 30 });
  const home = await api(page, 'GET', '/api/game');
  console.log(JSON.stringify(home.wallet));
  expect(home.wallet).toMatchObject({ balance: 30, earnedToday: 300, dailyCap: 300 });
});
