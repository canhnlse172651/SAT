import { expect, test } from '@playwright/test';
import { balanceOf, call, closeOpened, hvOf, newHv, reqId, setWallet, transactions } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

const bet = (page: import('@playwright/test').Page, requestId: string) =>
  call(page, 'POST', '/api/game/quiz/rounds', { level: 1, bet: 100, sound: false, requestId });

test('[018:AC-4.6] TC-030 Đặt cược song song: cùng requestId → một lượt, trừ một lần; khác requestId → đúng một thành công, còn lại 409', async () => {
  // step 1
  const h = await newHv({ balance: 1000 });
  const id = reqId();
  const same = await Promise.all(Array.from({ length: 5 }, () => bet(h.page, id)));
  console.log('same requestId →', same.map((r) => r.status).join(','));
  for (const r of same) expect(r.status, JSON.stringify(r.body)).toBeLessThan(300);
  expect(new Set(same.map((r) => r.body.roundId)).size).toBe(1);
  expect(await balanceOf(h.page)).toBe(900);
  expect((await transactions(h.page)).filter((t) => t.kind === 'quizBet')).toHaveLength(1);
  // step 2 ("two tabs" of an HV without an open round: a second new HV of the workspace, W(1000))
  const h2 = await hvOf(h.gvPage);
  await setWallet(h2.page, 1000);
  const two = await Promise.all([bet(h2.page, reqId()), bet(h2.page, reqId())]);
  console.log('different requestId →', two.map((r) => `${r.status} ${r.body?.error?.code ?? ''}`).join(','));
  expect(two.map((r) => r.status).sort()).toEqual([201, 409]);
  expect(two.find((r) => r.status === 409)!.body.error.code).toBe('ROUND_OPEN');
  // step 3
  for (const p of [h.page, h2.page]) {
    const bal = await balanceOf(p);
    expect(bal).toBe(900);
    expect((await transactions(p)).filter((t) => t.kind === 'quizBet')).toHaveLength(1);
    expect((await call(p, 'GET', '/api/game/quiz/status')).body.open).toBe(true);
  }
});
