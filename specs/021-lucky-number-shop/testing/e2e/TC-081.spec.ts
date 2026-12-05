import { expect, test } from '@playwright/test';
import { closeOpened, nextDay, seedHv, state, sweep } from './helpers';

test.afterEach(closeOpened);

test('[021:NFR-7] TC-081 100 draws: always 10 distinct numbers in 1 – 100, plausible frequencies', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page } = await seedHv(browser, 2);
  const freq = new Array<number>(101).fill(0);
  const days = new Set<string>();
  for (let k = 0; k < 100; k++) {
    await nextDay(page);
    await sweep(page);
    const s = await state(page);
    expect(s.latest.status).toBe('done');
    expect(days.has(s.latest.day)).toBe(false);
    days.add(s.latest.day);
    const w = s.latest.winners as number[];
    expect(w).toHaveLength(10);
    expect(new Set(w).size).toBe(10);
    for (const n of w) {
      expect(Number.isInteger(n) && n >= 1 && n <= 100).toBe(true);
      freq[n]!++;
    }
  }
  const counts = freq.slice(1);
  const chi = counts.reduce((a, c) => a + (c - 10) ** 2 / 10, 0);
  console.log('min', Math.min(...counts), 'max', Math.max(...counts), 'chi²(99)', chi.toFixed(1));
  expect(Math.max(...counts)).toBeLessThanOrEqual(30);
  expect(chi).toBeLessThan(160); // df 99: p ≈ 0.0001
});
