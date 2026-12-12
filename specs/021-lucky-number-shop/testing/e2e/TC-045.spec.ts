import { expect, test } from '@playwright/test';
import { closeOpened, hvOf, newWorkspace, seedHv, setVnTime, state, sweep, vnDay } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-10.2] TC-045 10 distinct winners in 1 – 100, the same for hv1 and hv2, another set for workspace B', async ({ browser }) => {
  test.setTimeout(90_000);
  const hv1 = await seedHv(browser, 1);
  const hv2 = await seedHv(browser, 2);
  const b = await newWorkspace(browser);
  const hb = await hvOf(browser, b.page);
  const t = await setVnTime(hv1.page, '20:00:05');
  await sweep(hv1.page);
  const day = vnDay(t);
  const [s1, s2, sb] = [await state(hv1.page), await state(hv2.page), await state(hb.page)];
  for (const s of [s1, s2, sb]) {
    expect(s.latest.status).toBe('done');
    expect(s.latest.day).toBe(day);
    expect(s.latest.winners).toHaveLength(10);
    expect(new Set(s.latest.winners).size).toBe(10);
    for (const n of s.latest.winners) expect(n >= 1 && n <= 100).toBe(true);
  }
  expect(s1.latest.winners).toEqual(s2.latest.winners);
  expect(sb.latest.winners).not.toEqual(s1.latest.winners);
});
