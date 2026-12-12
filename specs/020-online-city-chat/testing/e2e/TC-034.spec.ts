import { expect, test } from '@playwright/test';
import { api, card, city, closeOpened, dist, evidence, floatingChat, nameTag, onlineButton, openCity, player, row, rawJoin, rawMove, state, toGazebo, village, waitWalk, within } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-6.1] TC-034 a floating "Trò chuyện" shows next to the name of an HV within 3 m (also on card and list), only for the 3 nearest, and goes within 1 s when far or busy', async ({ browser }) => {
  test.setTimeout(300_000);
  const { hvs: [a, b, c, d, e] } = await city(browser, ['Người A', 'Người B', 'Người C', 'Người D', 'Người E']);
  await openCity(a!.page);
  const B = { hv: b!, cid: await rawJoin(b!) };
  // 1. B near A (both at the plaza spawn)
  await expect(a!.page.getByRole('button', { name: 'Trò chuyện với Người B' })).toBeVisible({ timeout: 5000 });
  await nameTag(a!.page, 'Người B').click();
  await expect(card(a!.page, 'Người B').getByRole('button', { name: 'Trò chuyện', exact: true })).toBeEnabled();
  await a!.page.keyboard.press('Escape');
  await onlineButton(a!.page).click();
  await expect(row(a!.page, b!.id).getByRole('button', { name: 'Trò chuyện', exact: true })).toBeEnabled();
  await a!.page.keyboard.press('Escape');
  await evidence(a!.page, 'TC-034', 1);
  // 2. C, D, E near A too, at different distances
  const C = { hv: c!, cid: await rawJoin(c!) };
  const D = { hv: d!, cid: await rawJoin(d!) };
  const E = { hv: e!, cid: await rawJoin(e!) };
  await rawMove(C, { x: 1.5, z: 3.5 });
  await rawMove(D, { x: -2.5, z: 4 });
  await rawMove(E, { x: 3.5, z: 5 });
  await a!.page.waitForTimeout(3000);
  const s = await state(a!.page);
  const own = s.own;
  const near = s.players.filter((p: any) => dist(p, own) <= 3 * s.metre).sort((p: any, q: any) => dist(p, own) - dist(q, own));
  console.log('TC-034 near', near.map((p: any) => `${p.name}:${(dist(p, own) / s.metre).toFixed(2)}`).join(' '));
  expect(near.length).toBe(4);
  const shown = await floatingChat(a!.page).evaluateAll((els) => els.map((el) => el.getAttribute('aria-label')));
  expect(shown.sort()).toEqual(near.slice(0, 3).map((p: any) => `Trò chuyện với ${p.name}`).sort());
  await evidence(a!.page, 'TC-034', 2);
  // 3. A walks away from B: B's floating button goes within 1 s of being > 3 m away
  const bAt = await player(a!.page, b!.id);
  const going = (async () => {
    await within(async () => dist((await village(a!.page)).player, bAt) > 3 * s.metre, 20_000, 20);
    return within(async () => (await a!.page.getByRole('button', { name: 'Trò chuyện với Người B' }).count()) === 0, 3000, 20);
  })();
  await toGazebo(a!.page);
  expect(await going, 'far').toBeLessThanOrEqual(1000);
  // 4. B busy: A back next to B, then B invites C
  await onlineButton(a!.page).click();
  await row(a!.page, b!.id).getByRole('button', { name: 'Đi tới' }).click();
  await waitWalk(a!.page);
  await expect(a!.page.getByRole('button', { name: 'Trò chuyện với Người B' })).toBeVisible({ timeout: 5000 });
  await api(b!.page, 'POST', '/api/city/invites', { cid: B.cid, to: c!.id });
  const t4 = await within(async () => (await a!.page.getByRole('button', { name: 'Trò chuyện với Người B' }).count()) === 0, 3000, 20);
  expect(t4, 'busy').toBeLessThanOrEqual(1000);
  await evidence(a!.page, 'TC-034', 3);
});
