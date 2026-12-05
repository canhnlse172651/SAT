import { expect, test } from '@playwright/test';
import { apiBet, apiSeq, closeOpened, newHv, transactions } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-12.6] TC-081 Giao dịch mang kind quizBet / quizWin, không chứa tên trò chơi', async () => {
  const { page } = await newHv({ balance: 100 });
  const r = await apiBet(page, 10);
  await apiSeq(page, r.body.roundId, 0, 'r'.repeat(20));
  const tx = (await transactions(page)).filter((t) => t.kind === 'quizBet' || t.kind === 'quizWin');
  expect(tx.map((t) => t.kind).sort()).toEqual(['quizBet', 'quizWin']);
  for (const t of tx) expect(JSON.stringify(t)).not.toMatch(/triệu phú|AI là/i);
  console.log(JSON.stringify(tx));
});
