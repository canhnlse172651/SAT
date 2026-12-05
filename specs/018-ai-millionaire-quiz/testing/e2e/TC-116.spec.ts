import { expect, test } from '@playwright/test';
import { apiBet, apiSkip, closeOpened, hvOf, newHv, serverClock, setWallet } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-17.4] TC-116 "Bỏ qua câu hỏi" đến ở 31,5 s được nhận; ở 32,5 s câu là hết giờ', async () => {
  const h1 = await newHv({ balance: 100 });
  const h2 = await hvOf(h1.gvPage);
  await setWallet(h2.page, 100);
  const r1 = await apiBet(h1.page, 10);
  await serverClock(h1.page, 31_500);
  const a = (await apiSkip(h1.page, r1.body.roundId, 0)).body;
  expect({ res: a.question.graded?.result, skipUsed: a.skipUsed }).toEqual({ res: 'skipped', skipUsed: true });
  const r2 = await apiBet(h2.page, 10);
  await serverClock(h2.page, 32_500);
  const b = (await apiSkip(h2.page, r2.body.roundId, 0)).body;
  expect({ res: b.question.graded?.result, wrong: b.wrong, skipUsed: b.skipUsed }).toEqual({ res: 'timeout', wrong: 1, skipUsed: false });
});
