import { expect, test } from '@playwright/test';
import { city, closeOpened, evidence, inviteBox, openCity, state } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-6.6] TC-039 an invitation is withdrawn by "Hủy lời mời", by the inviter leaving or by the invitee entering a lobby: closed on both, "Lời mời đã bị hủy." for the one still in the city', async ({ browser }) => {
  test.setTimeout(240_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(a!.page);
  await openCity(b!.page);
  const invite = async () => {
    await a!.page.getByRole('button', { name: 'Trò chuyện với Lê Bích' }).click();
    await expect(inviteBox(b!.page)).toBeVisible();
  };
  // 1. "Hủy lời mời"
  await invite();
  await a!.page.getByRole('button', { name: 'Hủy lời mời' }).click();
  await expect(inviteBox(b!.page)).toHaveCount(0);
  await expect(a!.page.getByText('Đang chờ Lê Bích đồng ý…')).toHaveCount(0);
  await expect(b!.page.getByText('Lời mời đã bị hủy.')).toBeVisible();
  await evidence(b!.page, 'TC-039', 1);
  // 2. A chooses "Quay lại" (leaves)
  await b!.page.waitForTimeout(6500);
  await invite();
  await a!.page.getByRole('button', { name: 'Quay lại', exact: true }).click();
  await expect(inviteBox(b!.page)).toHaveCount(0, { timeout: 3000 });
  await expect(b!.page.getByText('Lời mời đã bị hủy.')).toBeVisible();
  await evidence(b!.page, 'TC-039', 2);
  // 3. B enters a lobby
  await openCity(a!.page);
  await expect.poll(async () => (await state(a!.page)).players.length, { timeout: 10_000 }).toBe(1);
  await a!.page.waitForTimeout(6500);
  await invite();
  await b!.page.locator('.village-label[data-item="runner"]').click();
  await expect(a!.page.getByText('Đang chờ Lê Bích đồng ý…')).toHaveCount(0, { timeout: 10_000 });
  await expect(a!.page.getByText('Lời mời đã bị hủy.')).toBeVisible();
  await evidence(a!.page, 'TC-039', 3);
});
