import { expect, test } from '@playwright/test';
import { SPAWN, chatInput, city, closeOpened, dist, evidence, inviteBox, onlineButton, openCity, player, row, state, toGazebo } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-11.4] TC-074 in 2D, A invites B from the list without being near; no "Đi tới" or bubbles for A; B sees A standing at the start point', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích'], [{ noWebGL: true }, {}]);
  await openCity(a!.page);
  await openCity(b!.page);
  await expect(a!.page.locator('.city-layer')).toHaveAttribute('data-mode', '2d');
  await toGazebo(b!.page);
  // 1. list: "Trò chuyện" with B (far), no "Đi tới"
  await onlineButton(a!.page).click();
  const r = row(a!.page, b!.id);
  await expect(r.getByRole('button', { name: 'Đi tới' })).toHaveCount(0);
  await r.getByRole('button', { name: 'Trò chuyện', exact: true }).click();
  await expect(inviteBox(b!.page)).toBeVisible();
  // 2. B accepts, they chat
  await inviteBox(b!.page).getByRole('button', { name: 'Đồng ý' }).click();
  await chatInput(b!.page, 'Trần An').fill('Chào An');
  await chatInput(b!.page, 'Trần An').press('Enter');
  await expect(a!.page.locator('#city-tabpanel-chat li.city-message')).toHaveCount(1);
  await a!.page.waitForTimeout(500);
  await expect(a!.page.locator('.city-bubble')).toHaveCount(0);
  await evidence(a!.page, 'TC-074', 1);
  // 3. B sees A at the start point, standing
  const pa = await player(b!.page, a!.id);
  expect(dist(pa, SPAWN)).toBeLessThanOrEqual(0.83);
  expect(pa.walking).toBe(false);
  expect((await state(b!.page)).chat?.with).toBe(a!.id);
  await evidence(b!.page, 'TC-074', 2);
});
