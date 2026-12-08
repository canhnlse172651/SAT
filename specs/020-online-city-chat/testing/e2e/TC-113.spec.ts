import { expect, test } from '@playwright/test';
import { city, closeOpened, evidence, nameTag, onlineButton, openChannel, openCity, sendButton, state, within } from './helpers';

test.afterEach(closeOpened);

const LOST = 'Mất kết nối. Đang kết nối lại…';
const FAILED = 'Không kết nối được thành phố trực tuyến. Bạn vẫn dùng được bản đồ và trò chơi.';

test('[020:AC-9.8] TC-113 the browser going offline shows the lost-connection strip at once and makes no attempts until it is online again; online → reconnects within 1 s; 60 s offline → the failure line with "Thử lại"', async ({ browser }) => {
  test.setTimeout(240_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(a!.page);
  await openCity(b!.page);
  await openChannel(a!.page);
  await expect(nameTag(a!.page, 'Lê Bích')).toBeVisible();
  const attempts: number[] = [];
  a!.page.on('request', (r) => {
    if (r.url().includes('/api/city/stream')) attempts.push(Date.now());
  });
  // 1. offline
  await a!.ctx.setOffline(true);
  const t1 = await within(async () => a!.page.getByText(LOST).isVisible(), 5000, 25);
  console.log('TC-113 strip after', t1, 'ms');
  expect(t1).toBeLessThanOrEqual(1000);
  await expect(nameTag(a!.page, 'Lê Bích')).toBeHidden();
  await expect(onlineButton(a!.page)).toBeHidden();
  await expect(sendButton(a!.page)).toBeDisabled();
  for (const btn of await a!.page.getByRole('button', { name: /Trò chuyện/ }).all()) await expect(btn).toBeDisabled();
  await evidence(a!.page, 'TC-113', 1);
  // 2. no attempts for 15 s
  const from = Date.now();
  await a!.page.waitForTimeout(15_000);
  expect(attempts.filter((t) => t >= from), 'requests to /api/city/stream while offline').toEqual([]);
  // 3. online again
  const t3 = Date.now();
  await a!.ctx.setOffline(false);
  await expect.poll(() => attempts.filter((t) => t >= t3).length, { timeout: 5000, intervals: [25] }).toBeGreaterThan(0);
  const first = attempts.find((t) => t >= t3)! - t3;
  console.log('TC-113 first attempt after online', first, 'ms');
  expect(first).toBeLessThanOrEqual(1000);
  await expect(a!.page.getByText(LOST)).toBeHidden({ timeout: 5000 });
  await expect(nameTag(a!.page, 'Lê Bích')).toBeVisible({ timeout: 5000 });
  expect((await state(a!.page)).connection).toBe('online');
  // 4. offline again for 61 s
  await a!.ctx.setOffline(true);
  await expect(a!.page.getByText(LOST)).toBeVisible({ timeout: 2000 });
  await a!.page.waitForTimeout(61_000);
  await expect(a!.page.getByText(FAILED)).toBeVisible();
  await expect(a!.page.getByRole('button', { name: 'Thử lại' })).toBeVisible();
  await evidence(a!.page, 'TC-113', 2);
  await a!.ctx.setOffline(false);
});
