import { expect, test } from '@playwright/test';
import { apiBet, apiSkip, apiStatus, closeOpened, newHv, serverClock } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-11.8] TC-121 "Bỏ qua câu hỏi" ở t0+59\' là thao tác: mốc 60 phút tính lại từ lúc bỏ qua', async () => {
  const { page } = await newHv({ balance: 100 });
  const r = await apiBet(page, 10); // t0
  await serverClock(page, 59 * 60_000);
  const s = await apiSkip(page, r.body.roundId, 0); // t0+59'
  console.log('skip at t0+59\'', s.status, s.body?.question?.graded?.result, s.body?.status);
  await serverClock(page, 41 * 60_000);
  expect(await apiStatus(page)).toBe(true); // t0+100'
  await serverClock(page, 20 * 60_000);
  expect(await apiStatus(page)).toBe(false); // t0+120'
});
