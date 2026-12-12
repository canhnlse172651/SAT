import { expect, test } from '@playwright/test';
import { api, closeOpened, newHv, preset, resetClock, today, wallet } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-2.7] TC-106 topics are dealt like a deck: days 1 – 9 and 10 – 18 each all 9, day 10 ≠ day 9, a dev reset repeats nothing', async ({ browser }) => {
  test.setTimeout(300_000);
  // run 1: 19 days, no reset
  const a = await newHv(browser);
  await wallet(a.page, 150, 0);
  const days: string[] = [];
  try {
    days.push((await today(a.page)).missions[0].id);
    for (let k = 0; k < 18; k++) {
      await api(a.page, 'POST', '/api/dev/clock', { advanceMs: 86_400_000 });
      await wallet(a.page, 150);
      days.push((await today(a.page)).missions[0].id);
    }
    console.log('run 1:', days.join(' '));
    expect(new Set(days.slice(0, 9)).size).toBe(9);
    expect(new Set(days.slice(9, 18)).size).toBe(9);
    expect(days[9]).not.toBe(days[8]);
    for (let k = 1; k < days.length; k++) expect(days[k], `day ${k + 1}`).not.toBe(days[k - 1]);
  } finally {
    await resetClock(a.page);
  }
  // run 2: in the middle of a round the easy slot is reset by dev, then the next days
  const b = await newHv(browser);
  await wallet(b.page, 150, 0);
  const seen: string[] = [];
  try {
    seen.push((await today(b.page)).missions[0].id);
    for (let k = 0; k < 3; k++) {
      await api(b.page, 'POST', '/api/dev/clock', { advanceMs: 86_400_000 });
      await wallet(b.page, 150);
      seen.push((await today(b.page)).missions[0].id);
    }
    // day 4: dev reset of the easy slot to a topic already dealt in this round
    const t = await today(b.page);
    await preset(b.page, [seen[0]!, t.missions[1].id, t.missions[2].id]);
    const after: string[] = [];
    for (let k = 0; k < 5; k++) {
      await api(b.page, 'POST', '/api/dev/clock', { advanceMs: 86_400_000 });
      await wallet(b.page, 150);
      after.push((await today(b.page)).missions[0].id);
    }
    console.log('run 2: dealt', seen.join(' '), '| reset to', seen[0], '| next', after.join(' '));
    const round = [...seen, ...after];
    expect(new Set(round).size, round.join(' ')).toBe(9);
  } finally {
    await resetClock(b.page);
  }
});
