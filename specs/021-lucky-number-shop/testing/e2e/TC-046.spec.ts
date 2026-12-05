import { expect, test } from '@playwright/test';
import { call, closeOpened, pause, seedHv, setVnTime, state, sweep, vnDay } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-10.3] TC-046 the winners are sent to no device before the draw is done', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await seedHv(browser, 2);
  await pause(page, true);
  try {
    const t = await setVnTime(page, '19:00:00');
    const day = vnDay(t);
    const seen: string[] = [];
    const record = async () => {
      for (const p of ['/api/lucky', '/api/lucky/history']) seen.push(JSON.stringify((await call(page, 'GET', p)).body));
    };
    // 1. before 20:00
    await record();
    let s = await state(page);
    expect(s.open.day).toBe(day);
    expect(s.latest.day === day).toBe(false);
    // 2. 20:01, still down
    await setVnTime(page, '20:01:00');
    await record();
    s = await state(page);
    expect(s.latest).toMatchObject({ status: 'drawing', day });
    expect(s.latest.winners).toBeUndefined();
    const h = (await call(page, 'GET', '/api/lucky/history')).body;
    expect(h.draws.some((d: { day: string }) => d.day === day)).toBe(false);
    // 3. back up → a pass
    await pause(page, false);
    await sweep(page);
    s = await state(page);
    expect(s.latest).toMatchObject({ status: 'done', day });
    const winners: number[] = s.latest.winners;
    expect(winners).toHaveLength(10);
    // no earlier response carried that day's winners
    for (const body of seen) expect(body.includes(`"day":"${day}"`) && body.includes(JSON.stringify(winners))).toBe(false);
    for (const body of seen) expect(body).not.toContain(JSON.stringify(winners));
  } finally {
    await pause(page, false);
  }
});
