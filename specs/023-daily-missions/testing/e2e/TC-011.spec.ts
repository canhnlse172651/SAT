import { expect, test } from '@playwright/test';
import { balanceOf, claim, closeOpened, newHv, pastMidnight, preset, resetClock, today } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-2.5] TC-011 past 00:00 VN: a new day with 3 new missions at 0; the old reward → 409 MISSION_DAY_OVER', async ({ browser }) => {
  const { page } = await newHv(browser);
  try {
    const before = await preset(page, ['topic@khach-san', 'temple', 'run-1'], [0, 2, 0]);
    const oldDay = before.day;
    const bal = await balanceOf(page);
    await pastMidnight(page);
    const t = await today(page);
    console.log(oldDay, JSON.stringify(t));
    expect(t.day > oldDay).toBe(true);
    expect(t.missions).toHaveLength(3);
    for (const m of t.missions) expect(m.progress).toBe(0);
    const r = await claim(page, 'medium', oldDay);
    expect(r.status).toBe(409);
    expect(r.body.error.code).toBe('MISSION_DAY_OVER');
    expect(await balanceOf(page)).toBe(bal);
  } finally {
    await resetClock(page);
  }
});
