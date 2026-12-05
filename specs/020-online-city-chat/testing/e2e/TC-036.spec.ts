import { expect, test } from '@playwright/test';
import { chatTab, city, closeOpened, evidence, inviteBox, openCity, panel, player, toGazebo } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-6.3] TC-036 an invitation accepted within 30 s opens "Trò chuyện với …" on both, even after A walked away', async ({ browser }) => {
  test.setTimeout(150_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(a!.page);
  await openCity(b!.page);
  await a!.page.getByRole('button', { name: 'Trò chuyện với Lê Bích' }).click();
  await expect(inviteBox(b!.page)).toBeVisible();
  // 1. A walks away
  await toGazebo(a!.page);
  await expect.poll(async () => (await player(a!.page, b!.id))?.near).toBe(false);
  // 2. B accepts
  await inviteBox(b!.page).getByRole('button', { name: 'Đồng ý' }).click();
  for (const [p, other] of [[a!.page, 'Lê Bích'], [b!.page, 'Trần An']] as const) {
    await expect(panel(p)).toBeVisible();
    await expect(chatTab(p)).toHaveAttribute('aria-selected', 'true');
    await expect(chatTab(p)).toHaveAccessibleName(`Trò chuyện với ${other}`);
  }
  await evidence(a!.page, 'TC-036', 1);
});
