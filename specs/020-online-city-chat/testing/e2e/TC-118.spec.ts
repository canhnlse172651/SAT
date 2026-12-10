import { expect, test } from '@playwright/test';
import { HD, PHONE, card, city, closeOpened, evidence, nameTag, openCity, player, village } from './helpers';
import { goal, playerCard, profileBox, tapBody, waitProfile } from './profile-helpers';

test.afterEach(closeOpened);

test('[020:AC-16.1] TC-118 tapping a near HV (body or floating name) opens their "Hồ sơ" box, not the player card, and A does not walk — 1280×720 and 390×844', async ({ browser }) => {
  test.setTimeout(300_000);
  for (const [tag, viewport] of [['hd', HD], ['phone', PHONE]] as const) {
    const bName = `Phan Thị Bích ${tag}`;
    const { hvs: [a, b] } = await city(browser, ['Trần An', bName], { viewport });
    await openCity(a!.page);
    await openCity(b!.page);
    // precondition: both at the spawn, B near and standing still
    await expect.poll(async () => (await player(a!.page, b!.id))?.near, { timeout: 10_000 }).toBe(true);
    expect((await player(a!.page, b!.id)).walking).toBe(false);

    for (const how of ['body', 'name'] as const) {
      const before = await goal(a!.page);
      if (how === 'body') await tapBody(a!.page, b!.id);
      else await nameTag(a!.page, bName).click();
      const ms = await waitProfile(a!.page, b!.id, 'ok', 2000);
      console.log(`TC-118 ${tag} ${how}: profile ok after ${ms} ms`);
      const dlg = card(a!.page, bName);
      await expect(dlg).toHaveCount(1);
      await expect(a!.page.getByRole('dialog')).toHaveCount(1);
      await expect(profileBox(a!.page)).toBeVisible();
      await expect(profileBox(a!.page).locator('.city-profile__label')).toHaveText('Hồ sơ');
      await expect(playerCard(a!.page)).toHaveCount(0);
      await expect(dlg.getByRole('button', { name: 'Đi tới' })).toHaveCount(0);
      await a!.page.waitForTimeout(800);
      const v = await village(a!.page);
      expect(v.goal ?? null, `${tag} ${how}: A gets no new goal`).toEqual(before);
      expect(v.player?.walking, `${tag} ${how}: A does not walk`).toBe(false);
      await evidence(a!.page, 'TC-118', `${tag}-${how}`);
      // close the box ("Đóng")
      await dlg.getByRole('button', { name: 'Đóng' }).last().click();
      await expect(profileBox(a!.page)).toHaveCount(0);
    }
    await closeOpened();
  }
});
