import { expect, test } from '@playwright/test';
import { city, closeOpened, evidence, inviteBox, openCity, state, within } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-6.6] TC-039 an invitation is withdrawn by "Hủy lời mời", by the inviter leaving or by the invitee entering a lobby: closed on both, "Lời mời đã bị hủy." within 2 s for the one still in the city, never "Lời mời đã hết hạn."', async ({ browser }) => {
  test.setTimeout(240_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(a!.page);
  await openCity(b!.page);
  const expired = (p: typeof a.page) => p.getByText('Lời mời đã hết hạn.');
  const invite = async () => {
    await a!.page.getByRole('button', { name: 'Trò chuyện với Lê Bích' }).click();
    await expect(inviteBox(b!.page)).toBeVisible();
  };
  // 1. "Hủy lời mời"
  await invite();
  await a!.page.getByRole('button', { name: 'Hủy lời mời' }).click();
  const t1 = await within(async () => b!.page.getByText('Lời mời đã bị hủy.').isVisible(), 5000, 25);
  await expect(inviteBox(b!.page)).toHaveCount(0);
  await expect(a!.page.getByText('Đang chờ Lê Bích đồng ý…')).toHaveCount(0);
  await expect(expired(b!.page)).toHaveCount(0);
  await evidence(b!.page, 'TC-039', 1);
  // 2. A chooses "Quay lại" (leaves)
  await b!.page.waitForTimeout(6500);
  await invite();
  await a!.page.getByRole('button', { name: 'Quay lại', exact: true }).click();
  const t2 = await within(async () => b!.page.getByText('Lời mời đã bị hủy.').isVisible(), 5000, 25);
  await expect(inviteBox(b!.page)).toHaveCount(0);
  await expect(expired(b!.page)).toHaveCount(0);
  await evidence(b!.page, 'TC-039', 2);
  // 3. B enters a lobby while the invitation box is showing
  await openCity(a!.page);
  await expect.poll(async () => (await state(a!.page)).players.length, { timeout: 10_000 }).toBe(1);
  await a!.page.waitForTimeout(6500);
  await invite();
  await b!.page.locator('.village-label[data-item="runner"]').click();
  await b!.page.locator('.village-loading[data-loading="loading"]').waitFor({ timeout: 60_000 });
  const t3 = await within(async () => a!.page.getByText('Lời mời đã bị hủy.').isVisible(), 5000, 25);
  await expect(a!.page.getByText('Đang chờ Lê Bích đồng ý…')).toHaveCount(0);
  await a!.page.waitForTimeout(1000);
  await expect(expired(a!.page)).toHaveCount(0);
  console.log('TC-039 ms', t1, t2, t3);
  for (const [t, n] of [[t1, 1], [t2, 2], [t3, 3]] as const) expect(t, `step ${n} "Lời mời đã bị hủy." delay`).toBeLessThanOrEqual(2000);
  await evidence(a!.page, 'TC-039', 3);
});
