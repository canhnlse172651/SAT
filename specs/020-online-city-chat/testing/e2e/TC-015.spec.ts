import { expect, test } from '@playwright/test';
import { city, closeOpened, evidence, onlineButton, openCity, playersDialog } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-3.3] TC-015 alone in the city, "Đang online: 1" opens "Chưa có ai khác trong thành phố."', async ({ browser }) => {
  test.setTimeout(120_000);
  const { hvs: [a] } = await city(browser, ['']);
  await openCity(a!.page);
  await expect(onlineButton(a!.page)).toHaveText('Đang online: 1');
  await onlineButton(a!.page).click();
  await expect(playersDialog(a!.page).getByText('Chưa có ai khác trong thành phố.', { exact: true })).toBeVisible();
  await expect(playersDialog(a!.page).locator('[data-player]')).toHaveCount(0);
  await evidence(a!.page, 'TC-015', 1);
});
