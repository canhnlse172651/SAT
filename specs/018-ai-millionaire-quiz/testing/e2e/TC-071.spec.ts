import { expect, test } from '@playwright/test';
import { api, apiBet, apiSeq, apiStatus, balanceOf, closeOpened, newHv, serverClock } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-11.5] TC-071 Quá 60 phút không thao tác kể từ thao tác cuối: lượt thua, không cho chơi tiếp', async () => {
  const { page } = await newHv({ balance: 100 });
  const r = await apiBet(page, 50);
  await serverClock(page, 4 * 60_000);
  await apiSeq(page, r.body.roundId, 0, 'r');
  await serverClock(page, 59 * 60_000 + 59_000);
  expect(await apiStatus(page)).toBe(true);
  await serverClock(page, 2_000);
  expect(await apiStatus(page)).toBe(false);
  expect(await balanceOf(page)).toBe(50);
  const v = (await api(page, 'GET', '/api/game/quiz?open=1')).round;
  expect(v.status).toBe('lost');
  expect(v.endReason).toBe('idle');
  expect(v.result).not.toBeNull();
});
