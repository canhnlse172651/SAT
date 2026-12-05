import { expect, test } from '@playwright/test';
import { channelTexts, city, closeOpened, dist, evidence, goOffline, guideTo, openChannel, openCity, player, sayChannel, state, village, waitWalk, within } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-9.3] TC-060 coming back after 8 s offline: the line goes, B at its new place, "Đang online" right, the 2 missed messages added once, B sees A where A is', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(a!.page);
  await openCity(b!.page);
  await openChannel(a!.page);
  await sayChannel(b!.page, 'Trước khi mất mạng');
  await expect.poll(() => channelTexts(a!.page)).toEqual(['Trước khi mất mạng']);
  await goOffline(a!);
  const t0 = Date.now();
  await b!.page.waitForTimeout(1200);
  await sayChannel(b!.page, 'Tin lỡ 1');
  await b!.page.waitForTimeout(1200);
  await sayChannel(b!.page, 'Tin lỡ 2');
  await guideTo(b!.page, 'Công viên', 'Chòi nghỉ mát');
  await waitWalk(b!.page);
  await a!.page.waitForTimeout(Math.max(0, 8000 - (Date.now() - t0)));
  await a!.ctx.setOffline(false);
  await within(async () => (await state(a!.page)).connection === 'online', 15_000);
  await expect(a!.page.getByText('Mất kết nối. Đang kết nối lại…')).toHaveCount(0);
  const bOwn = (await state(b!.page)).own;
  await expect.poll(async () => dist((await player(a!.page, b!.id)) ?? { x: 99, z: 99 }, bOwn)).toBeLessThanOrEqual(0.83);
  expect((await state(a!.page)).online).toBe(2);
  await expect.poll(() => channelTexts(a!.page)).toEqual(['Trước khi mất mạng', 'Tin lỡ 1', 'Tin lỡ 2']);
  const aOwn = (await village(a!.page)).player;
  await expect.poll(async () => dist((await player(b!.page, a!.id)) ?? { x: 99, z: 99 }, aOwn)).toBeLessThanOrEqual(0.83);
  console.log('TC-060 offline ms', Date.now() - t0);
  await evidence(a!.page, 'TC-060', 1);
});
