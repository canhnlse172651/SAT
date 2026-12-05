import { expect, test } from '@playwright/test';
import { city, closeOpened, evidence, onlineButton, openCity, state } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-1.1] TC-001 an HV with S26 open (3D or 2D) is in the city: connection online, "Đang online: 2" on both', async ({ browser }) => {
  test.setTimeout(120_000);
  const { hvs: [a, b] } = await city(browser, ['', ''], [{}, { noWebGL: true }]);
  await openCity(a!.page);
  await openCity(b!.page);
  expect((await state(b!.page)).connection).toBe('online');
  await expect(b!.page.locator('.city-layer')).toHaveAttribute('data-mode', '2d');
  await expect(a!.page.locator('.city-layer')).toHaveAttribute('data-mode', '3d');
  for (const p of [a!.page, b!.page]) {
    await expect(onlineButton(p)).toHaveText(/Đang online: 2/, { timeout: 3000 });
    expect((await state(p)).connection).toBe('online');
  }
  await evidence(a!.page, 'TC-001', 1);
  await evidence(b!.page, 'TC-001', 2);
});
