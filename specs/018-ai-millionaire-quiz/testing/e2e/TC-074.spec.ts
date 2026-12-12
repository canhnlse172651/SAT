import { expect, test } from '@playwright/test';
import { api, apiBet, apiSeq, apiStatus, closeOpened, newHv, serverClock } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

const MIN = 60_000;

test('[018:AC-11.8] TC-074 Mở lại S25 (GET ?open=1) là thao tác: mốc 60 phút tính lại từ lần mở', async () => {
  const { page } = await newHv({ balance: 100 });
  const r = await apiBet(page, 10); // t0
  await serverClock(page, 4 * MIN);
  await apiSeq(page, r.body.roundId, 0, 'r'); // t0+4'
  await serverClock(page, 46 * MIN);
  await api(page, 'GET', '/api/game/quiz?open=1'); // t0+50'
  await serverClock(page, 59 * MIN);
  expect(await apiStatus(page)).toBe(true); // t0+109'
  await serverClock(page, 2 * MIN);
  expect(await apiStatus(page)).toBe(false); // t0+111'
});
