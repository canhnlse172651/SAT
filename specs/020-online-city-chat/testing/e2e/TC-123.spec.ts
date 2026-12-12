import { expect, test } from '@playwright/test';
import { blockAsk, card, city, closeOpened, evidence, nameTag, openCity, player, state, waitWalk, within } from './helpers';
import { goal, profileBox, tapBody, waitProfile, toasts, watchToasts } from './profile-helpers';

test.afterEach(closeOpened);

test('[020:AC-16.6] TC-123 "Hồ sơ": "Chặn" (Hủy keeps it; Chặn closes + "Đã chặn {B}."), "Bỏ chặn" keeps it open, "Đóng" / Esc / tap outside close it (focus back, no walk), one box at a time, B leaving closes it with "{B} đã rời thành phố."', async ({ browser }) => {
  test.setTimeout(300_000);
  const [aName, bName, cName] = ['Trần An', 'Phan Thị Bích', 'Đỗ Cường'];
  const { hvs: [a, b, c] } = await city(browser, [aName, bName, cName]);
  await openCity(a!.page);
  await openCity(b!.page);
  await openCity(c!.page);
  // C steps ~1–2 m aside so the three chibis do not hide each other's body (still near)
  await c!.page.mouse.click(640 + 70, 360 + 35);
  await waitWalk(c!.page);
  await expect.poll(async () => (await player(a!.page, b!.id))?.near, { timeout: 10_000 }).toBe(true);
  await expect.poll(async () => (await player(a!.page, c!.id))?.near, { timeout: 10_000 }).toBe(true);
  await expect.poll(async () => (await player(a!.page, c!.id))?.walking, { timeout: 10_000 }).toBe(false);
  const pb = await player(a!.page, b!.id);
  const pc = await player(a!.page, c!.id);
  console.log('TC-123 B / C on A\'s screen', pb.sx, pb.sy, pc.sx, pc.sy);
  expect(Math.hypot(pb.sx - pc.sx, pb.sy - pc.sy), 'B and C drawn apart').toBeGreaterThan(24);
  await watchToasts(a!.page);
  const boxB = card(a!.page, bName);

  // 1. "Chặn" → "Hủy" keeps the box; "Chặn" → "Chặn" closes it with "Đã chặn {B}."
  await tapBody(a!.page, b!.id);
  await waitProfile(a!.page, b!.id);
  await boxB.getByRole('button', { name: 'Chặn', exact: true }).click();
  await expect(blockAsk(a!.page, bName)).toBeVisible();
  await blockAsk(a!.page, bName).getByRole('button', { name: 'Hủy' }).click();
  await expect(blockAsk(a!.page, bName)).toHaveCount(0);
  await expect(profileBox(a!.page)).toBeVisible();
  await boxB.getByRole('button', { name: 'Chặn', exact: true }).click();
  await blockAsk(a!.page, bName).getByRole('button', { name: 'Chặn', exact: true }).click();
  await expect(profileBox(a!.page)).toHaveCount(0);
  await expect.poll(() => toasts(a!.page)).toContain(`Đã chặn ${bName}.`);
  await evidence(a!.page, 'TC-123', 1);

  // 2. reopen: "Bỏ chặn", no "Trò chuyện"
  await tapBody(a!.page, b!.id);
  await waitProfile(a!.page, b!.id);
  await expect(boxB.getByRole('button', { name: 'Bỏ chặn' })).toBeVisible();
  await expect(boxB.getByRole('button', { name: 'Trò chuyện', exact: true })).toHaveCount(0);
  await evidence(a!.page, 'TC-123', 2);

  // 3. "Bỏ chặn": "Đã bỏ chặn {B}.", the box stays with "Chặn" and "Trò chuyện"
  await boxB.getByRole('button', { name: 'Bỏ chặn' }).click();
  await expect.poll(() => toasts(a!.page)).toContain(`Đã bỏ chặn ${bName}.`);
  await expect(profileBox(a!.page)).toBeVisible();
  await expect(boxB.getByRole('button', { name: 'Chặn', exact: true })).toBeVisible();
  await expect(boxB.getByRole('button', { name: 'Trò chuyện', exact: true })).toBeVisible();
  await evidence(a!.page, 'TC-123', 3);

  // 4. "Đóng" (focus back to where the box was opened: the floating name), Esc, a tap outside (no new goal)
  await boxB.getByRole('button', { name: 'Đóng' }).last().click();
  await expect(profileBox(a!.page)).toHaveCount(0);
  const tagB = nameTag(a!.page, bName);
  await tagB.click();
  await waitProfile(a!.page, b!.id);
  await boxB.getByRole('button', { name: 'Đóng' }).last().click();
  await expect(profileBox(a!.page)).toHaveCount(0);
  await expect(tagB).toBeFocused();
  await tagB.click();
  await waitProfile(a!.page, b!.id);
  await a!.page.keyboard.press('Escape');
  await expect(profileBox(a!.page)).toHaveCount(0);
  await expect(tagB).toBeFocused();
  await tagB.click();
  await waitProfile(a!.page, b!.id);
  const before = await goal(a!.page);
  await a!.page.mouse.click(300, 520); // the map, outside the box
  await expect(profileBox(a!.page)).toHaveCount(0);
  await a!.page.waitForTimeout(800);
  expect(await goal(a!.page), 'a tap outside only closes the box').toEqual(before);
  await evidence(a!.page, 'TC-123', 4);

  // 5. B's box open, then a tap on C: only one box — C's (soft: step 6 still runs when this fails)
  await tapBody(a!.page, b!.id);
  await waitProfile(a!.page, b!.id);
  await tapBody(a!.page, c!.id);
  await a!.page.waitForTimeout(2600);
  const after5 = { profile: (await state(a!.page)).profile, dialogs: await a!.page.getByRole('dialog').count() };
  console.log('TC-123 step 5 after the tap on C:', JSON.stringify(after5));
  await evidence(a!.page, 'TC-123', 5);
  expect.soft(after5.profile, 'step 5: C\'s "Hồ sơ" replaces B\'s').toEqual({ id: c!.id, status: 'ok' });
  expect.soft(after5.dialogs, 'step 5: exactly one box').toBe(1);
  await expect.soft(card(a!.page, cName)).toBeVisible({ timeout: 500 });
  if (await profileBox(a!.page).count()) await profileBox(a!.page).getByRole('button', { name: 'Đóng' }).last().click();
  await expect(profileBox(a!.page)).toHaveCount(0);

  // 6. B's box open; B chooses "Quay lại": closed ≤ 2 s with "{B} đã rời thành phố."
  await tapBody(a!.page, b!.id);
  await waitProfile(a!.page, b!.id);
  await b!.page.getByRole('button', { name: 'Quay lại' }).first().click();
  const ms = await within(async () => (await profileBox(a!.page).count()) === 0, 5000, 25);
  console.log('TC-123 box closed after B left in ms', ms);
  expect(ms).toBeLessThanOrEqual(2000);
  await expect.poll(() => toasts(a!.page)).toContain(`${bName} đã rời thành phố.`);
  await evidence(a!.page, 'TC-123', 6);
});
