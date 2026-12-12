import { expect, test } from '@playwright/test';
import { city, closeOpened, dismissBoxes, evidence, onlineButton, openCity, state, waitScene, within } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-1.6] TC-006 "Đang online: {n}" counts the HV itself and updates within 2 s: 1 → 2 → 3 → 2', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b, c] } = await city(browser, ['', '', '']);
  await openCity(a!.page);
  await expect(onlineButton(a!.page)).toHaveText('Đang online: 1');
  const shows = (n: number) => within(async () => (await onlineButton(a!.page).innerText()).trim() === `Đang online: ${n}`, 6000, 25);
  for (const [hv, n] of [[b!, 2], [c!, 3]] as const) {
    await hv.page.goto('/giai-tri');
    await within(async () => (await state(hv.page)).connection === 'online', 40_000, 25);
    expect(await shows(n), `after entry ${n - 1}`).toBeLessThanOrEqual(2000);
    await waitScene(hv.page);
    await dismissBoxes(hv.page);
  }
  await b!.page.getByRole('button', { name: 'Quay lại', exact: true }).click();
  expect(await shows(2), 'after B left').toBeLessThanOrEqual(2000);
  // [data-city] is written every 200 ms (test-cases.md: wait up to 600 ms before reading it)
  await expect.poll(async () => (await state(a!.page)).online, { timeout: 600, intervals: [100] }).toBe(2);
  await evidence(a!.page, 'TC-006', 1);
});
