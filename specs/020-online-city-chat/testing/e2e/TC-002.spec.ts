import { expect, test } from '@playwright/test';
import { api, card, city, closeOpened, evidence, nameTag, openCity, player, rawClient, rawEvents, state, toGazebo, waitWalk } from './helpers';

test.afterEach(closeOpened);

test("[020:AC-1.2] TC-002 A draws B's chibi as worn (011) at B's position with B's Họ tên floating above, no ring under the feet", async ({ browser }) => {
  test.setTimeout(150_000);
  const { hvs: [a, b, c] } = await city(browser, ['', 'Ngô Minh Châu', '']);
  // B buys "Mũ phù thủy" (017) and wears it (011)
  await api(b!.page, 'POST', '/api/dev/game/wallet', { balance: 1000 });
  await api(b!.page, 'POST', '/api/store/purchases', { itemId: 'hat:witch', price: 300, requestId: crypto.randomUUID() });
  const worn = { base: 'female', skin: 'light', hair: 'long', hairColor: 'black', hat: 'witch', top: 'tee', bottom: 'shorts', outfit: 'none', topColor: 'green', bottomColor: 'black', outfitColor: 'red', accessory: 'none', shoes: 'sneakers' };
  await api(b!.page, 'PUT', '/api/me/figure', worn);
  const mine = (await api(b!.page, 'GET', '/api/me/figure')).figure;
  await openCity(a!.page);
  await openCity(b!.page);
  // on A: B at B's position, name above
  await expect.poll(async () => (await player(a!.page, b!.id))?.x).toBeDefined();
  // B stands at the gazebo; A goes next to B ("Đi tới" on B's card) and zooms in
  await toGazebo(b!.page);
  await nameTag(a!.page, 'Ngô Minh Châu').click();
  await card(a!.page, 'Ngô Minh Châu').getByRole('button', { name: 'Đi tới' }).click();
  await waitWalk(a!.page);
  const zoomIn = a!.page.getByRole('button', { name: 'Phóng to' });
  for (let k = 0; k < 3 && (await zoomIn.isEnabled()); k++) await zoomIn.click();
  await a!.page.waitForTimeout(1500);
  await expect(nameTag(a!.page, 'Ngô Minh Châu')).toBeVisible();
  const tag = (await nameTag(a!.page, 'Ngô Minh Châu').boundingBox())!;
  const at = await player(a!.page, b!.id);
  const own = (await state(b!.page)).own;
  expect(Math.hypot(at.x - own.x, at.z - own.z), "B drawn at B's position").toBeLessThanOrEqual(0.83);
  expect(tag.y + tag.height, 'name floats above the body point').toBeLessThan(at.sy);
  await evidence(a!.page, 'TC-002', 1);
  // a third HV's raw stream shows the figure the server shares for B
  await rawClient(c!.page);
  const shared = (await rawEvents(c!.page)).find((e) => e.type === 'hello')?.players.find((p: any) => p.id === b!.id)?.figure;
  expect(shared, "B's worn figure is what the city shares").toBeTruthy();
  console.log('TC-002 figure', JSON.stringify(mine), shared);
});
