import { expect, test } from '@playwright/test';
import { api, claim, closeOpened, newHv, preset } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-9.4] TC-048 3 rewards + the bonus = +170 xu in exactly 4 transactions; every re-send answers "already"', async ({ browser }) => {
  const { page } = await newHv(browser);
  await preset(page, ['topic@benh-vien', 'temple', 'quiz-1'], [3, 2, 1]);
  const before = (await api(page, 'GET', '/api/game')).wallet.balance;
  const amounts: Record<string, number> = {};
  for (const slot of ['easy', 'medium', 'hard', 'bonus']) {
    const r = await claim(page, slot);
    expect(r.status, JSON.stringify(r.body)).toBe(200);
    expect(r.body.result).toBe('claimed');
    amounts[slot] = r.body.amount;
  }
  expect(amounts).toEqual({ easy: 50, medium: 40, hard: 30, bonus: 50 });
  for (let k = 0; k < 3; k++)
    for (const slot of ['easy', 'medium', 'hard', 'bonus']) {
      const r = await claim(page, slot);
      expect(r.status).toBe(200);
      expect(r.body.result).toBe('already');
    }
  const after = (await api(page, 'GET', '/api/game')).wallet.balance;
  expect(after - before).toBe(170);
  const tx = (await api(page, 'GET', '/api/game/transactions')).items;
  console.log(JSON.stringify(tx));
  const mine = tx.filter((x: { kind?: string }) => x.kind === 'mission' || x.kind === 'missionBonus');
  expect(mine.reduce((s: number, x: { amount: number }) => s + x.amount, 0)).toBe(170);
  expect(mine).toHaveLength(4);
});
