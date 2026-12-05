import { expect, test } from '@playwright/test';
import { city, closeOpened, evidence, inviteBox, openCity } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-6.4] TC-037 "Từ chối" closes B\'s box and A sees "{B} đã từ chối lời mời."', async ({ browser }) => {
  test.setTimeout(150_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(a!.page);
  await openCity(b!.page);
  await a!.page.getByRole('button', { name: 'Trò chuyện với Lê Bích' }).click();
  await expect(inviteBox(b!.page)).toBeVisible();
  await inviteBox(b!.page).getByRole('button', { name: 'Từ chối' }).click();
  await expect(inviteBox(b!.page)).toHaveCount(0);
  await expect(a!.page.getByText('Lê Bích đã từ chối lời mời.')).toBeVisible();
  await expect(a!.page.getByText('Đang chờ Lê Bích đồng ý…')).toHaveCount(0);
  await evidence(a!.page, 'TC-037', 1);
});
