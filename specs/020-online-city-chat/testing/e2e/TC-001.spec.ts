import { expect, test } from '@playwright/test';
import { city, closeOpened, evidence, onlineButton, openCity, state } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-1.1] TC-001 an HV with S26 open (3D) is in the city: connection online, "Đang online: 2" on both, each sees the other', async ({ browser }) => {
  test.setTimeout(120_000);
  const { hvs: [a, b] } = await city(browser, ['', '']);
  // 1. A opens S26 and waits for the 3D map; 2. B opens S26
  await openCity(a!.page);
  expect((await state(a!.page)).connection).toBe('online');
  await openCity(b!.page);
  // 3. read [data-city] and the top-bar button on both
  for (const [me, other] of [[a!, b!], [b!, a!]] as const) {
    await expect(me.page.locator('[data-scene3d="error"]')).toHaveCount(0);
    await expect(onlineButton(me.page)).toHaveText(/Đang online: 2/, { timeout: 3000 });
    await expect.poll(async () => ((await state(me.page)).players ?? []).map((p: any) => p.id), { timeout: 3000 }).toContain(other.id);
    expect((await state(me.page)).connection).toBe('online');
  }
  await evidence(a!.page, 'TC-001', 1);
});
