import { expect, test } from '@playwright/test';
import { channelIcon, channelInput, city, closeOpened, evidence, goOffline, onlineButton, openChannel, openCity, sendButton, state, village, waitWalk, within } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-9.1] TC-058 a lost connection shows "Mất kết nối. Đang kết nối lại…" within 3 s, hides the others and "Đang online", turns off "Gửi" / "Trò chuyện" (text kept); the map keeps working', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(a!.page);
  await openCity(b!.page);
  await openChannel(a!.page);
  await channelInput(a!.page).fill('đang gõ dở');
  await goOffline(a!);
  const t = await within(async () => a!.page.getByText('Mất kết nối. Đang kết nối lại…').isVisible(), 6000, 50);
  expect(t).toBeLessThanOrEqual(3000);
  await expect(onlineButton(a!.page)).toHaveCount(0);
  // [data-city] is written every 200 ms (test-cases.md "Đã xây": wait up to 600 ms before reading)
  await expect.poll(async () => (await state(a!.page)).players, { timeout: 1000 }).toEqual([]);
  await expect(a!.page.locator('.city-tag')).toHaveCount(0);
  await expect(channelInput(a!.page)).toHaveValue('đang gõ dở');
  await expect(sendButton(a!.page)).toBeDisabled();
  await expect(a!.page.getByRole('button', { name: /^Trò chuyện với/ })).toHaveCount(0);
  await evidence(a!.page, 'TC-058', 1);
  // 2. the map: walk, drag, zoom, choose a (scenery) building
  await a!.page.getByRole('button', { name: 'Thu gọn' }).click();
  await a!.page.getByRole('button', { name: 'Chỉ đường', exact: true }).click();
  await a!.page.getByRole('menuitem', { name: 'Công viên', exact: true }).click();
  await a!.page.getByRole('menuitem', { name: 'Chòi nghỉ mát', exact: true }).click();
  await waitWalk(a!.page);
  const t0 = (await village(a!.page)).target;
  await a!.page.mouse.move(700, 300);
  await a!.page.mouse.down();
  for (let s = 1; s <= 10; s++) await a!.page.mouse.move(700 - s * 20, 300 + s * 12);
  await a!.page.mouse.up();
  await expect.poll(async () => (await village(a!.page)).target).not.toEqual(t0);
  const z0 = (await village(a!.page)).zoom;
  await a!.page.getByRole('button', { name: 'Phóng to' }).click();
  await expect.poll(async () => (await village(a!.page)).zoom).not.toBe(z0);
  await a!.page.locator('.village-label[data-item="community"]').click();
  await waitWalk(a!.page);
  expect(a!.page.url()).toMatch(/\/giai-tri$/);
  // "Lịch sử xu" once the network is back
  await a!.ctx.setOffline(false);
  await a!.page.getByRole('button', { name: 'Lịch sử xu' }).click();
  await expect(a!.page.getByRole('dialog', { name: /Lịch sử xu/ })).toBeVisible();
  await evidence(a!.page, 'TC-058', 2);
  void channelIcon;
});
