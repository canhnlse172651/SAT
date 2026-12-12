import { expect, test } from '@playwright/test';
import { card, city, closeOpened, evidence, inviteFromList, nameTag, openCity, player, state, toGazebo, village, waitWalk } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-3.1] TC-013 tapping B (body or floating name) opens B\'s card without moving A: far → "Đi tới", "Chặn", "Đóng"; near → "Trò chuyện", no "Đi tới"; busy → "Đang bận"', async ({ browser }) => {
  test.setTimeout(240_000);
  const { hvs: [a, b, c] } = await city(browser, ['', 'Phan Thị Bích', ''], [{}, {}, {}]);
  await openCity(a!.page);
  await openCity(b!.page);
  await toGazebo(b!.page);
  // 1. A taps B's body
  await expect.poll(async () => (await player(a!.page, b!.id))?.sx, { timeout: 5000 }).not.toBeNull();
  const pb = await player(a!.page, b!.id);
  const before = await village(a!.page);
  await a!.page.mouse.click(pb.sx, pb.sy);
  const dlg = card(a!.page, 'Phan Thị Bích');
  await expect(dlg).toBeVisible();
  await a!.page.waitForTimeout(800);
  const after = await village(a!.page);
  expect(after.goal, 'A gets no new goal').toEqual(before.goal);
  expect(after.player.walking).toBe(false);
  await expect(dlg.getByRole('button', { name: 'Đi tới' })).toBeVisible();
  await expect(dlg.getByRole('button', { name: 'Chặn', exact: true })).toBeVisible();
  await expect(dlg.getByRole('button', { name: 'Đóng' }).first()).toBeVisible();
  await evidence(a!.page, 'TC-013', 1);
  // 2. A walks next to B ("Đi tới"), taps B's floating name
  await dlg.getByRole('button', { name: 'Đi tới' }).click();
  await waitWalk(a!.page);
  await expect.poll(async () => (await player(a!.page, b!.id))?.near).toBe(true);
  await nameTag(a!.page, 'Phan Thị Bích').click();
  await expect(dlg).toBeVisible();
  await expect(dlg.getByRole('button', { name: 'Trò chuyện', exact: true })).toBeVisible();
  await expect(dlg.getByRole('button', { name: 'Đi tới' })).toHaveCount(0);
  await evidence(a!.page, 'TC-013', 2);
  // B busy (C walks next to B and invites B — V26-96: no 2D city, an invitation needs to be near): the card shows "Đang bận"
  await openCity(c!.page);
  await toGazebo(c!.page);
  await expect.poll(async () => (await player(c!.page, b!.id))?.near, { timeout: 10_000 }).toBe(true);
  await inviteFromList(c!.page, b!.id);
  await expect.poll(async () => (await player(a!.page, b!.id))?.busy, { timeout: 3000 }).toBe(true);
  await expect(dlg.getByText('Đang bận', { exact: true })).toBeVisible();
  await evidence(a!.page, 'TC-013', 3);
  void state;
});
