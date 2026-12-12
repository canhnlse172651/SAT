import { expect, test } from '@playwright/test';
import { card, city, closeOpened, evidence, nameTag, openCity, player, state, toGazebo, village, waitWalk } from './helpers';
import { goal, playerCard, profileBox, tapBody, waitProfile } from './profile-helpers';

test.afterEach(closeOpened);

test('[020:AC-16.2] TC-119 tapping a far HV keeps the AC-3.1 player card ("Đi tới", "Chặn", "Đóng"; no "Hồ sơ"); after "Đi tới" (near) the name opens "Hồ sơ"', async ({ browser }) => {
  test.setTimeout(240_000);
  const bName = 'Phan Thị Bích';
  const { hvs: [a, b] } = await city(browser, ['Trần An', bName]);
  await openCity(a!.page);
  await openCity(b!.page);
  // precondition: B stands at "Chòi nghỉ mát" (> 3 map metres from A)
  await toGazebo(b!.page);
  await expect.poll(async () => (await player(a!.page, b!.id))?.near, { timeout: 10_000 }).toBe(false);
  await expect.poll(async () => (await player(a!.page, b!.id))?.walking, { timeout: 10_000 }).toBe(false);
  const dlg = card(a!.page, bName);

  for (const how of ['body', 'name'] as const) {
    const before = await goal(a!.page);
    if (how === 'body') await tapBody(a!.page, b!.id);
    else await nameTag(a!.page, bName).click();
    await expect(dlg).toBeVisible();
    await expect(playerCard(a!.page)).toBeVisible();
    await expect(profileBox(a!.page)).toHaveCount(0);
    await expect(dlg.getByRole('button', { name: 'Đi tới' })).toBeVisible();
    await expect(dlg.getByRole('button', { name: 'Chặn', exact: true })).toBeVisible();
    await expect(dlg.getByRole('button', { name: 'Đóng' }).first()).toBeVisible();
    await expect(dlg.getByText('Hồ sơ', { exact: true })).toHaveCount(0);
    await expect(dlg.getByRole('img', { name: `Ảnh bìa của ${bName}` })).toHaveCount(0);
    await a!.page.waitForTimeout(800);
    expect((await state(a!.page)).profile, `${how}: [data-city].profile`).toBeNull();
    const v = await village(a!.page);
    expect(v.goal ?? null, `${how}: A gets no new goal`).toEqual(before);
    expect(v.player?.walking, `${how}: A does not walk`).toBe(false);
    await evidence(a!.page, 'TC-119', how);
    if (how === 'body') {
      await dlg.getByRole('button', { name: 'Đóng' }).last().click();
      await expect(dlg).toHaveCount(0);
    }
  }

  // 3. "Đi tới" → A stops next to B → tap B's floating name → "Hồ sơ"
  await dlg.getByRole('button', { name: 'Đi tới' }).click();
  await waitWalk(a!.page);
  await expect.poll(async () => (await player(a!.page, b!.id))?.near, { timeout: 5000 }).toBe(true);
  await nameTag(a!.page, bName).click();
  await waitProfile(a!.page, b!.id, 'ok', 2000);
  await expect(profileBox(a!.page)).toBeVisible();
  await expect(profileBox(a!.page).locator('.city-profile__label')).toHaveText('Hồ sơ');
  await expect(card(a!.page, bName).getByRole('button', { name: 'Đi tới' })).toHaveCount(0);
  await evidence(a!.page, 'TC-119', 'near');
});
