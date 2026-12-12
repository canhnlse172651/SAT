import { expect, test } from '@playwright/test';
import { card, inviteFromList, city, closeOpened, evidence, inviteBox, nameTag, onlineButton, openCity, playersDialog, row } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-6.7] TC-040 while A invites B, C sees "Đang bận" instead of "Trò chuyện" at A and B, and every "Trò chuyện" of A is off', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b, c] } = await city(browser, ['Trần An', 'Lê Bích', 'Phạm Cường']);
  for (const hv of [a!, b!, c!]) await openCity(hv.page);
  await inviteFromList(a!.page, b!.id);
  await expect(inviteBox(b!.page)).toBeVisible();
  // 1. C looks at A and B (floating buttons, list)
  await expect(c!.page.getByRole('button', { name: 'Trò chuyện với Trần An' })).toHaveCount(0, { timeout: 2000 });
  await expect(c!.page.getByRole('button', { name: 'Trò chuyện với Lê Bích' })).toHaveCount(0);
  await expect(nameTag(c!.page, 'Trần An')).toContainText('Đang bận');
  await expect(nameTag(c!.page, 'Lê Bích')).toContainText('Đang bận');
  await onlineButton(c!.page).click();
  for (const id of [a!.id, b!.id]) {
    await expect(row(c!.page, id).getByText('Đang bận', { exact: true })).toBeVisible();
    await expect(row(c!.page, id).getByRole('button', { name: 'Trò chuyện', exact: true })).toHaveCount(0);
  }
  await evidence(c!.page, 'TC-040', 1);
  // 2. on A every "Trò chuyện" is off (C's card, list, floating)
  await expect(a!.page.getByRole('button', { name: 'Trò chuyện với Phạm Cường' })).toHaveCount(0);
  await onlineButton(a!.page).click();
  await expect(row(a!.page, c!.id).getByRole('button', { name: 'Trò chuyện', exact: true })).toBeDisabled();
  await a!.page.keyboard.press('Escape');
  await expect(playersDialog(a!.page)).toHaveCount(0);
  await nameTag(a!.page, 'Phạm Cường').click();
  await expect(card(a!.page, 'Phạm Cường').getByRole('button', { name: 'Trò chuyện', exact: true })).toBeDisabled();
  await evidence(a!.page, 'TC-040', 2);
});
