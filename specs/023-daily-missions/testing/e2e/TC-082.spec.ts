import { expect, test } from '@playwright/test';
import { api, call, closeOpened, newHv, pastMidnight, preset, resetClock } from './helpers';

test.afterEach(closeOpened);

test('[023:NFR-3] TC-082 50 × two parallel claims of the same reward (a new day each time): never credited twice, balance = history', async ({ browser }) => {
  test.setTimeout(600_000);
  const { page } = await newHv(browser);
  let doubles = 0;
  let credited = 0;
  try {
    for (let k = 0; k < 50; k++) {
      if (k > 0) await pastMidnight(page, 60_000);
      const t = await preset(page, ['topic@khach-san', 'temple', 'run-1'], [5, 2, 1]);
      const [a, b] = await Promise.all([
        call(page, 'POST', '/api/missions/claims', { day: t.day, slot: 'easy' }),
        call(page, 'POST', '/api/missions/claims', { day: t.day, slot: 'easy' }),
      ]);
      const claimed = [a, b].filter((r) => r.status === 200 && r.body.result === 'claimed').length;
      const already = [a, b].filter((r) => r.status === 200 && r.body.result === 'already').length;
      if (claimed !== 1 || already !== 1) console.log(k, a.status, JSON.stringify(a.body).slice(0, 120), b.status, JSON.stringify(b.body).slice(0, 120));
      if (claimed > 1) doubles++;
      credited += claimed * 50;
    }
    const home = await api(page, 'GET', '/api/game');
    const tx = (await api(page, 'GET', '/api/game/transactions')).items as { amount?: number }[];
    const sum = tx.reduce((s, x) => s + (x.amount ?? 0), 0);
    console.log('doubles', doubles, 'credited', credited, 'balance', home.wallet.balance, 'history', tx.length, sum);
    expect(doubles).toBe(0);
    expect(credited).toBe(50 * 50);
    expect(home.wallet.balance).toBe(credited);
    expect(sum).toBe(home.wallet.balance);
  } finally {
    await resetClock(page);
  }
});
