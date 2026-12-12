import { expect, test } from '@playwright/test';
import { card, city, closeOpened, evidence, inviteBox, inviteFromList, nameTag, onlineButton, openCity, player, row, toGazebo, within } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-3.5] TC-017 an open card / list follows B within 1 s: "Ở gần" + buttons, "Đang bận", closed with "{B} đã rời thành phố."', async ({ browser }) => {
  test.setTimeout(240_000);
  const { hvs: [a, b, c] } = await city(browser, ['', 'Trịnh Văn Bảo', ''], [{}, {}, {}]);
  await openCity(a!.page);
  await openCity(b!.page);
  await openCity(c!.page);
  await toGazebo(b!.page);
  // A has B's card open (B far), C has the list open
  await nameTag(a!.page, 'Trịnh Văn Bảo').click();
  const dlg = card(a!.page, 'Trịnh Văn Bảo');
  await expect(dlg.getByRole('button', { name: 'Đi tới' })).toBeVisible();
  await onlineButton(c!.page).click();
  // 1. B walks back to A ("Đi tới" on A)
  await onlineButton(b!.page).click();
  await row(b!.page, a!.id).getByRole('button', { name: 'Đi tới' }).click();
  await within(async () => (await player(a!.page, b!.id))?.near === true, 30_000, 25);
  const t1 = await within(async () => (await dlg.getByText('Ở gần', { exact: true }).count()) > 0 && (await dlg.getByRole('button', { name: 'Đi tới' }).count()) === 0, 3000, 25);
  expect(t1, '"Ở gần" and the buttons change').toBeLessThanOrEqual(1000);
  // 2. B accepts C's invitation (C stands at the start point next to A — V26-96: no 2D city, an invitation needs to be near)
  await expect.poll(async () => (await player(c!.page, b!.id))?.near, { timeout: 10_000 }).toBe(true);
  await row(c!.page, b!.id).getByRole('button', { name: 'Trò chuyện', exact: true }).click();
  await expect(inviteBox(b!.page)).toBeVisible();
  await inviteBox(b!.page).getByRole('button', { name: 'Đồng ý' }).click();
  const t2 = await within(async () => (await dlg.getByText('Đang bận', { exact: true }).count()) > 0, 3000, 25);
  expect(t2, '"Đang bận"').toBeLessThanOrEqual(1000);
  await evidence(a!.page, 'TC-017', 1);
  // 3. B leaves the city
  await b!.page.getByRole('button', { name: 'Quay lại', exact: true }).click();
  const t3 = await within(async () => (await dlg.count()) === 0 && (await a!.page.getByText('Trịnh Văn Bảo đã rời thành phố.').count()) > 0, 4000, 25);
  console.log('TC-017', t1, t2, t3);
  expect(t3, 'card closed with the toast').toBeLessThanOrEqual(1000);
  await evidence(a!.page, 'TC-017', 2);
  void inviteFromList;
});
