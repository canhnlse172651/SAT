import { expect, test } from '@playwright/test';
import { city, closeOpened, dist, evidence, guideTo, openCity, player, state, waitWalk } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-2.3] TC-011 once B stands still, its position on B and on A differ by ≤ 0,5 map metre', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b] } = await city(browser, ['', '']);
  await openCity(a!.page);
  await openCity(b!.page);
  for (const [where, sub] of [['Cửa hàng', undefined], ['Công viên', 'Hồ và cầu gỗ']] as const) {
    await guideTo(b!.page, where, sub);
    await waitWalk(b!.page);
    await expect.poll(async () => (await player(a!.page, b!.id))?.walking, { timeout: 5000 }).toBe(false);
    const s = await state(b!.page);
    const onA = await player(a!.page, b!.id);
    const d = dist(s.own, onA) / s.metre;
    console.log('TC-011', where, d.toFixed(3));
    expect(d).toBeLessThanOrEqual(0.5);
  }
  await evidence(a!.page, 'TC-011', 1);
});
