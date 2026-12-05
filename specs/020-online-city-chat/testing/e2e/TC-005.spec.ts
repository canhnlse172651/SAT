import { expect, test } from '@playwright/test';
import { city, closeOpened, evidence, goOffline, openCity, player, state, waitOnline, within } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-1.5] TC-005 a lost network or a closed tab removes B from A within 10 s', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b] } = await city(browser, ['', '']);
  await openCity(a!.page);
  await openCity(b!.page);
  await waitOnline(a!.page, 2);
  // 1. network lost
  await goOffline(b!);
  const t1 = await within(async () => !(await player(a!.page, b!.id)), 15_000, 100);
  expect(t1, 'network lost').toBeLessThanOrEqual(10_000);
  await b!.ctx.setOffline(false);
  await within(async () => (await state(b!.page)).connection === 'online', 30_000);
  await waitOnline(a!.page, 2, 5000);
  // 2. the tab is closed
  await b!.page.close();
  const t2 = await within(async () => !(await player(a!.page, b!.id)), 15_000, 100);
  console.log('TC-005 times', t1, t2);
  await evidence(a!.page, 'TC-005', 1);
  expect(t2, 'tab closed').toBeLessThanOrEqual(10_000);
});
