import { expect, test } from '@playwright/test';
import { channelList, city, closeOpened, evidence, openChannel, openCity, panel } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-4.4] TC-021 an empty "Kênh chung" shows "Chưa có tin nhắn nào trong 24 giờ qua. Hãy chào mọi người!"', async ({ browser }) => {
  test.setTimeout(120_000);
  const { hvs: [a] } = await city(browser, ['']);
  await openCity(a!.page);
  await openChannel(a!.page);
  await expect(panel(a!.page).getByText('Chưa có tin nhắn nào trong 24 giờ qua. Hãy chào mọi người!', { exact: true })).toBeVisible();
  await expect(channelList(a!.page)).toHaveCount(0);
  await evidence(a!.page, 'TC-021', 1);
});
