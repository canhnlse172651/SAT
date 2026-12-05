import { expect, test } from '@playwright/test';
import { api, apiBet, apiNext, apiSeq, closeOpened, newHv, serverClock, transactions } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-10.2] TC-060 19 câu đúng, câu 20 hết giờ khi HV đã rời đi: tiền thắng vẫn được cộng đúng một lần', async () => {
  const { page } = await newHv({ balance: 100 });
  const r = await apiBet(page, 10);
  const id = r.body.roundId;
  await apiSeq(page, id, 0, 'r'.repeat(19));
  await apiNext(page, id);
  await serverClock(page, 33_000);
  const game = await api(page, 'GET', '/api/game');
  const balance = game.wallet?.balance ?? game.balance;
  console.log('GET /api/game balance', balance);
  expect(balance).toBe(120);
  const wins = (await transactions(page)).filter((t) => t.kind === 'quizWin');
  expect(wins).toHaveLength(1);
  expect(wins[0].amount).toBe(30);
});
