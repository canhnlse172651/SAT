import { expect, test } from '@playwright/test';
import { api, closeOpened, newHv, resetClock, today, wallet } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-2.8] TC-107 12 days: never the same activity / game 3 days in a row; with 50 xu the activity is "temple" every day', async ({ browser }) => {
  test.setTimeout(300_000);
  for (const balance of [150, 50]) {
    const hv = await newHv(browser);
    const med: string[] = [];
    const hard: string[] = [];
    try {
      for (let k = 0; k < 12; k++) {
        if (k > 0) await api(hv.page, 'POST', '/api/dev/clock', { advanceMs: 86_400_000 });
        await wallet(hv.page, balance, 0);
        const t = await today(hv.page);
        med.push(t.missions[1].id);
        hard.push(t.missions[2].id);
      }
    } finally {
      await resetClock(hv.page);
    }
    console.log(`balance ${balance}: medium ${med.join(' ')} | hard ${hard.join(' ')}`);
    if (balance === 150) {
      for (let k = 2; k < 12; k++) {
        expect(med[k] === med[k - 1] && med[k] === med[k - 2], `medium days ${k - 1}–${k + 1}`).toBe(false);
        expect(hard[k] === hard[k - 1] && hard[k] === hard[k - 2], `hard days ${k - 1}–${k + 1}`).toBe(false);
      }
    } else expect(med.every((m) => m === 'temple'), med.join(' ')).toBe(true);
  }
});
