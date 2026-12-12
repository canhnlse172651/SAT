import { expect, test } from '@playwright/test';
import { MAP, city, closeOpened, dismissBoxes, evidence, onlineButton, openCity, state, waitScene } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-1.10] TC-110 S26\'s 3D file failing twice is retried (~0,5 s, ~1,5 s): the third load shows the 3D map with no error screen and no client event; A is in the city', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(b!.page);
  const loads: number[] = [];
  await a!.page.route(/\/assets\/city-scene-[^/]+\.js$/, (r) => {
    loads.push(Date.now());
    return loads.length <= 2 ? r.abort('failed') : r.continue();
  });
  const events: string[] = [];
  a!.page.on('request', (r) => {
    if (r.method() === 'POST' && r.url().includes('/api/client-events')) events.push(r.postData() ?? '');
  });
  // 1. A opens S26
  await a!.page.goto(MAP);
  // 2. the map shows
  await waitScene(a!.page, 60_000);
  await expect.poll(async () => (await state(a!.page)).connection, { timeout: 20_000 }).toBe('online');
  await dismissBoxes(a!.page);
  const gaps = loads.slice(1).map((t, i) => t - loads[i]!);
  console.log('TC-110 loads', loads.length, 'gaps ms', JSON.stringify(gaps), 'client-events', JSON.stringify(events));
  expect(loads.length, 'requests to the 3D file').toBe(3);
  expect(gaps[0]!).toBeGreaterThanOrEqual(250);
  expect(gaps[0]!).toBeLessThanOrEqual(750);
  expect(gaps[1]!).toBeGreaterThanOrEqual(750);
  expect(gaps[1]!).toBeLessThanOrEqual(2250);
  await expect(a!.page.getByText('Không tải được hình 3D')).toHaveCount(0);
  await expect(a!.page.locator('[data-scene3d="error"]')).toHaveCount(0);
  expect(events).toEqual([]);
  // 3. B sees A, "Đang online: 2"
  await expect(onlineButton(b!.page)).toHaveText(/Đang online: 2/, { timeout: 3000 });
  await expect.poll(async () => ((await state(b!.page)).players ?? []).map((p: any) => p.id)).toContain(a!.id);
  await evidence(a!.page, 'TC-110', 1);
});
