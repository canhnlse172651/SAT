import { expect, test } from '@playwright/test';
import { card, city, closeOpened, dist, evidence, nameTag, openCity, player, playersDialog, onlineButton, row, toGazebo, village, waitWalk, state } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-3.4] TC-016 "Đi tới" on B\'s card or list row closes it and walks A to the walkable point nearest B', async ({ browser }) => {
  test.setTimeout(240_000);
  const { hvs: [a, b] } = await city(browser, ['', 'Đỗ Văn Bình']);
  await openCity(a!.page);
  await openCity(b!.page);
  // from the card
  await toGazebo(b!.page);
  const bAt = await player(a!.page, b!.id);
  await nameTag(a!.page, 'Đỗ Văn Bình').click();
  await card(a!.page, 'Đỗ Văn Bình').getByRole('button', { name: 'Đi tới' }).click();
  await expect(card(a!.page, 'Đỗ Văn Bình')).toHaveCount(0);
  await waitWalk(a!.page);
  const end1 = (await village(a!.page)).player;
  console.log('TC-016 card', dist(end1, bAt).toFixed(2));
  expect(dist(end1, bAt), 'next to B').toBeLessThanOrEqual(1.7);
  // from the list (B moved on)
  await b!.page.getByRole('button', { name: 'Chỉ đường', exact: true }).click();
  await b!.page.getByRole('menuitem', { name: 'Số may mắn', exact: true }).click();
  await waitWalk(b!.page);
  await expect.poll(async () => (await player(a!.page, b!.id))?.near, { timeout: 30_000 }).toBe(false);
  await expect.poll(async () => (await player(a!.page, b!.id))?.walking, { timeout: 30_000 }).toBe(false);
  const bAt2 = await player(a!.page, b!.id);
  console.log('TC-016 B after shop', JSON.stringify(bAt2), JSON.stringify((await state(b!.page)).own), JSON.stringify((await village(a!.page)).player));
  await onlineButton(a!.page).click();
  await row(a!.page, b!.id).getByRole('button', { name: 'Đi tới' }).click();
  await expect(playersDialog(a!.page)).toHaveCount(0);
  await waitWalk(a!.page);
  const end2 = (await village(a!.page)).player;
  console.log('TC-016 list', dist(end2, bAt2).toFixed(2));
  expect(dist(end2, bAt2)).toBeLessThanOrEqual(1.7);
  await evidence(a!.page, 'TC-016', 1);
});
