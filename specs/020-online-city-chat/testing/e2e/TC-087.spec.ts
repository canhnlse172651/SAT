import { expect, test } from '@playwright/test';
import { HD, bots, card, city, closeOpened, evidence, nameTag, openChannel, openCity, postAll, rawJoin, village } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-12.4] TC-087 clicks and drags on the see-through parts of the panel and of a card never reach the map: no goal, no card of the HV behind, no building, no pan', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích'], { viewport: HD });
  await openCity(a!.page);
  const B = { hv: b!, cid: await rawJoin(b!) };
  await postAll([B], ['Một']);
  await postAll([B], ['Hai']);
  await bots(a!.page, 2, false);
  await openChannel(a!.page);
  const box = (await a!.page.locator('section.city-panel').boundingBox())!;
  const last = (await a!.page.locator('#city-tabpanel-channel li.city-message').last().boundingBox())!;
  const before = await village(a!.page);
  // 1. gaps of the panel (margin beside the messages, space under the last one)
  for (const [x, y] of [[box.x + box.width - 6, last.y + last.height / 2], [box.x + box.width / 2, last.y + last.height + 8]] as const) {
    await a!.page.mouse.click(x, y);
    await a!.page.waitForTimeout(400);
  }
  // 2. press and drag 80 px there
  await a!.page.mouse.move(box.x + box.width - 6, last.y + last.height + 8);
  await a!.page.mouse.down();
  for (let s = 1; s <= 8; s++) await a!.page.mouse.move(box.x + box.width - 6 + s * 10, last.y + last.height + 8);
  await a!.page.mouse.up();
  await a!.page.waitForTimeout(600);
  const after = await village(a!.page);
  expect(after.goal).toEqual(before.goal);
  expect(after.target).toEqual(before.target);
  expect(after.player.walking).toBe(false);
  expect(after.highlight).toEqual(before.highlight);
  expect(await a!.page.getByRole('dialog').count()).toBe(0);
  await evidence(a!.page, 'TC-087', 1);
  // 3. a see-through part of a player card
  await a!.page.getByRole('button', { name: 'Thu gọn' }).click();
  await nameTag(a!.page, 'Lê Bích').click();
  const cb = (await card(a!.page, 'Lê Bích').boundingBox())!;
  await a!.page.mouse.click(cb.x + 4, cb.y + cb.height - 4);
  await a!.page.waitForTimeout(500);
  const after2 = await village(a!.page);
  expect(after2.goal).toEqual(before.goal);
  expect(after2.target).toEqual(before.target);
});
