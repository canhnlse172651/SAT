import { expect, test } from '@playwright/test';
import { city, closeOpened, evidence, goOffline, openCity, state, within } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-9.4] TC-061 after 60 s without a connection: "Không kết nối được thành phố trực tuyến. Bạn vẫn dùng được bản đồ và trò chơi." + "Thử lại", no more automatic attempts; "Thử lại" reconnects', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a] } = await city(browser, ['Trần An']);
  await openCity(a!.page);
  const tries: number[] = [];
  a!.page.on('request', (r) => {
    if (r.url().includes('/api/city/stream')) tries.push(Date.now());
  });
  await goOffline(a!);
  await a!.page.waitForTimeout(61_000);
  const line = a!.page.getByText('Không kết nối được thành phố trực tuyến. Bạn vẫn dùng được bản đồ và trò chơi.');
  await expect(line).toBeVisible();
  const retry = a!.page.getByRole('button', { name: 'Thử lại' });
  await expect(retry).toBeVisible();
  await evidence(a!.page, 'TC-061', 1);
  const n = tries.length;
  await a!.page.waitForTimeout(8000);
  expect(tries.length, 'no more automatic attempts').toBe(n);
  // 2.
  await a!.ctx.setOffline(false);
  await retry.click();
  await within(async () => (await state(a!.page)).connection === 'online', 15_000);
  await expect(line).toHaveCount(0);
  await evidence(a!.page, 'TC-061', 2);
});
