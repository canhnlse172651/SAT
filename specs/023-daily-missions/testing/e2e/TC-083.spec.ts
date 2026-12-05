import { expect, test } from '@playwright/test';
import { api, balanceOf, claim, clockToVn, closeOpened, newHv, preset, resetClock } from './helpers';

test.afterEach(closeOpened);

test('[023:NFR-4] TC-083 23:59:58 VN: a claim before 00:00 is credited, from 00:00:00 it is refused (409) and nothing is credited', async ({ browser }) => {
  const { page } = await newHv(browser);
  try {
    await clockToVn(page, '23:59:58');
    const t = await preset(page, ['topic@khach-san', 'temple', 'run-1'], [5, 2, 0]);
    const a = await claim(page, 'easy', t.day);
    expect(a.status).toBe(200);
    expect(a.body.result).toBe('claimed');
    const bal = await balanceOf(page);
    expect(bal).toBe(50);
    await api(page, 'POST', '/api/dev/clock', { advanceMs: 3_000 });
    const b = await claim(page, 'medium', t.day);
    expect(b.status).toBe(409);
    expect(b.body.error.code).toBe('MISSION_DAY_OVER');
    expect(await balanceOf(page)).toBe(50);
  } finally {
    await resetClock(page);
  }
});
