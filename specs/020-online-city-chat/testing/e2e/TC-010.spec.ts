import { expect, test } from '@playwright/test';
import { SPAWN, city, closeOpened, dist, evidence, guideTo, openCity, player, state, waitWalk } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-2.2] TC-010 A opening S26 while B walks to the farthest building sees B mid-route, then going on to the goal', async ({ browser }) => {
  test.setTimeout(240_000);
  const { hvs: [a, b] } = await city(browser, ['', '']);
  await openCity(b!.page);
  // 1. B chooses the farthest place (the temple in the west outskirts); 2 s later A opens S26
  await guideTo(b!.page, 'Chùa');
  await b!.page.waitForTimeout(2000);
  await a!.page.goto('/giai-tri');
  await expect.poll(async () => !!(await player(a!.page, b!.id)), { timeout: 30_000 }).toBe(true);
  const first = await player(a!.page, b!.id);
  console.log('TC-010 first', JSON.stringify(first));
  expect(dist(first, SPAWN), 'not at the start point').toBeGreaterThan(2);
  expect(first.walking).toBe(true);
  await waitWalk(b!.page, 90_000).catch(() => undefined);
  await expect.poll(async () => (await player(a!.page, b!.id))?.walking, { timeout: 90_000 }).toBe(false);
  const goal = (await state(b!.page)).own;
  expect(dist(await player(a!.page, b!.id), goal)).toBeLessThanOrEqual(0.83);
  await evidence(a!.page, 'TC-010', 1);
});
