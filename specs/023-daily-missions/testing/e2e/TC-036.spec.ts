import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, guide, newHv, openMap, openPanel, pray, preset, row, sameHvOtherDevice, village } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-6.3] TC-036 the open panel updates ≤ 3 s after the bridge on this device; a prayer from device 2 shows 1/2 at the next opening', async ({ browser }) => {
  test.setTimeout(150_000);
  const one = await newHv(browser, { viewport: DESKTOP });
  await preset(one.page, ['bridge', 'temple', 'run-1']);
  await openMap(one.page);
  // 1. "Chỉ đường" → bridge, reopen the panel at once while walking
  await guide(one.page, 'Công viên', 'Hồ và cầu gỗ');
  await openPanel(one.page);
  const r = row(one.page, 'bridge');
  await expect(r).toHaveAttribute('data-state', 'doing');
  // arrival = the chibi stops walking
  await expect.poll(async () => (await village(one.page)).player.walking, { timeout: 10_000 }).toBe(true);
  await expect.poll(async () => (await village(one.page)).player.walking, { timeout: 60_000 }).toBe(false);
  const t0 = Date.now();
  await expect(r).toHaveAttribute('data-state', 'done', { timeout: 3000 });
  console.log('row updated', Date.now() - t0, 'ms after arrival');
  await expect(r.locator('.mission-row__state')).toHaveText('Hoàn thành');
  await evidence(one.page, 'TC-036', 1);
  // 2. device 2 sends a prayer; device 1 reopens the panel
  const two = await sameHvOtherDevice(browser, one.ctx);
  expect((await pray(two.page)).status).toBe(201);
  await one.page.keyboard.press('Escape');
  await openPanel(one.page);
  await expect(row(one.page, 'temple').locator('.mission-row__count')).toHaveText('1/2');
  await evidence(one.page, 'TC-036', 2);
});
