import { expect, test } from '@playwright/test';
import { channelIcon, channelTexts, city, closeOpened, evidence, onlineButton, openCity, panel, playersDialog, postAll, senders, toGazebo } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-4.10] TC-027 "Kênh chung" failing to load shows "Không tải được Kênh chung." + "Thử lại", the map and the city still work, "Thử lại" loads it', async ({ browser }) => {
  test.setTimeout(180_000);
  const { g, hvs: [a] } = await city(browser, ['']);
  await postAll(await senders(browser, g.page, 1), ['Tin có sẵn']);
  await a!.page.route('**/api/city/channel', (r) => (r.request().method() === 'GET' ? r.abort() : r.continue()));
  await openCity(a!.page);
  // 1.
  await channelIcon(a!.page).click();
  await expect(panel(a!.page).getByRole('alert')).toContainText('Không tải được Kênh chung.');
  const retry = panel(a!.page).getByRole('button', { name: 'Thử lại' });
  await expect(retry).toBeVisible();
  await evidence(a!.page, 'TC-027', 1);
  // 2. walk, "Đang online"
  await toGazebo(a!.page);
  await onlineButton(a!.page).click();
  await expect(playersDialog(a!.page)).toBeVisible();
  await a!.page.keyboard.press('Escape');
  // 3. unblock, "Thử lại"
  await a!.page.unroute('**/api/city/channel');
  if (!(await retry.isVisible())) await channelIcon(a!.page).click();
  await retry.click();
  await expect.poll(() => channelTexts(a!.page)).toEqual(['Tin có sẵn']);
  await evidence(a!.page, 'TC-027', 2);
});
