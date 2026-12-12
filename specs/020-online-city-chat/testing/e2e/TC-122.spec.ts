import { expect, test } from '@playwright/test';
import { card, chatTab, city, closeOpened, evidence, foldButton, inviteBox, menu, nameTag, openCity, optionsButton, panel, player, state } from './helpers';
import { profileBox, tapBody, waitProfile } from './profile-helpers';

test.afterEach(closeOpened);

test('[020:AC-16.5] TC-122 "Trò chuyện" in "Hồ sơ" closes the box and invites (30 s expiry), or opens the running private chat without a new invitation; busy → "Đang bận" without "Trò chuyện"; A busy → "Trò chuyện" off', async ({ browser }) => {
  test.setTimeout(300_000);
  const [aName, bName, cName] = ['Trần An', 'Phan Thị Bích', 'Đỗ Cường'];
  const { hvs: [a, b, c] } = await city(browser, [aName, bName, cName]);
  // all three accept "Quy tắc trò chuyện" ("Tôi đã hiểu" in openCity); A and B first at the spawn
  await openCity(a!.page);
  await openCity(b!.page);
  await expect.poll(async () => (await player(a!.page, b!.id))?.near, { timeout: 10_000 }).toBe(true);
  const boxB = card(a!.page, bName);
  const waiting = a!.page.getByText(`Đang chờ ${bName} đồng ý…`);
  const invitedB = inviteBox(b!.page).filter({ hasText: `${aName} muốn trò chuyện với bạn.` });

  // 1. A opens B's "Hồ sơ" → "Trò chuyện": the box closes, A waits, B is invited; unanswered it expires after 30 s
  await tapBody(a!.page, b!.id);
  await waitProfile(a!.page, b!.id);
  await boxB.getByRole('button', { name: 'Trò chuyện', exact: true }).click();
  await expect(profileBox(a!.page)).toHaveCount(0);
  await expect(waiting).toBeVisible();
  await expect(a!.page.getByRole('button', { name: 'Hủy lời mời' })).toBeVisible();
  await expect(invitedB).toBeVisible();
  await evidence(a!.page, 'TC-122', '1-waiting');
  await evidence(b!.page, 'TC-122', '1-invited');
  await b!.page.waitForTimeout(31_000);
  await expect(invitedB).toHaveCount(0);
  await expect(waiting).toHaveCount(0);
  await expect(a!.page.getByText('Lời mời đã hết hạn.')).toBeVisible();

  // 1 (again) + 2. invite from the box, B chooses "Đồng ý": a private chat on both
  await tapBody(a!.page, b!.id);
  await waitProfile(a!.page, b!.id);
  await boxB.getByRole('button', { name: 'Trò chuyện', exact: true }).click();
  await expect(profileBox(a!.page)).toHaveCount(0);
  await expect(invitedB).toBeVisible();
  await invitedB.getByRole('button', { name: 'Đồng ý' }).click();
  await expect.poll(async () => (await state(a!.page)).chat?.with, { timeout: 5000 }).toBe(b!.id);
  await expect.poll(async () => (await state(b!.page)).chat?.with, { timeout: 5000 }).toBe(a!.id);
  await expect(chatTab(a!.page)).toHaveAttribute('aria-selected', 'true');

  // 3. A folds the panel, reopens B's "Hồ sơ", "Trò chuyện": box closes, panel on "Trò chuyện với {B}", no new invitation
  await foldButton(a!.page).click();
  await expect(panel(a!.page)).toBeHidden();
  await tapBody(a!.page, b!.id);
  await waitProfile(a!.page, b!.id);
  await expect(boxB.getByText('Đang bận', { exact: true })).toHaveCount(0);
  await boxB.getByRole('button', { name: 'Trò chuyện', exact: true }).click();
  await expect(profileBox(a!.page)).toHaveCount(0);
  await expect(panel(a!.page)).toBeVisible();
  await expect(chatTab(a!.page)).toHaveAttribute('aria-selected', 'true');
  await expect(chatTab(a!.page)).toContainText(`Trò chuyện với ${bName}`);
  await b!.page.waitForTimeout(1000);
  await expect(inviteBox(b!.page)).toHaveCount(0);
  expect((await state(a!.page)).invite?.out ?? null, 'no new invitation sent').toBeNull();
  await evidence(a!.page, 'TC-122', 3);

  // 4. C (near) opens B's "Hồ sơ": "Đang bận", no "Trò chuyện"
  await openCity(c!.page);
  await expect.poll(async () => (await player(c!.page, b!.id))?.near, { timeout: 10_000 }).toBe(true);
  await nameTag(c!.page, bName).click();
  await waitProfile(c!.page, b!.id);
  const boxCB = card(c!.page, bName);
  await expect(boxCB.getByText('Đang bận', { exact: true })).toBeVisible();
  await expect(boxCB.getByRole('button', { name: 'Trò chuyện', exact: true })).toHaveCount(0);
  await evidence(c!.page, 'TC-122', 4);
  await boxCB.getByRole('button', { name: 'Đóng' }).last().click();

  // 5. A opens C's "Hồ sơ": "Trò chuyện" is off (A is busy)
  await expect.poll(async () => (await player(a!.page, c!.id))?.near, { timeout: 10_000 }).toBe(true);
  await nameTag(a!.page, cName).click();
  await waitProfile(a!.page, c!.id);
  const boxAC = card(a!.page, cName);
  await expect(boxAC.getByRole('button', { name: 'Trò chuyện', exact: true })).toBeDisabled();
  await evidence(a!.page, 'TC-122', 5);
  await boxAC.getByRole('button', { name: 'Đóng' }).last().click();

  // 6. B ends the chat; C invites B (B does not answer); A opens B's "Hồ sơ": "Đang bận", no "Trò chuyện"
  await optionsButton(b!.page).click();
  await menu(b!.page).getByRole('menuitem', { name: 'Kết thúc' }).click();
  await b!.page.getByRole('alertdialog').filter({ hasText: `Kết thúc trò chuyện với ${aName}?` }).getByRole('button', { name: 'Kết thúc' }).click();
  await expect.poll(async () => (await state(b!.page)).chat ?? null, { timeout: 5000 }).toBeNull();
  await nameTag(c!.page, bName).click();
  await waitProfile(c!.page, b!.id);
  await expect(boxCB.getByRole('button', { name: 'Trò chuyện', exact: true })).toBeEnabled({ timeout: 3000 });
  await boxCB.getByRole('button', { name: 'Trò chuyện', exact: true }).click();
  await expect(inviteBox(b!.page).filter({ hasText: `${cName} muốn trò chuyện với bạn.` })).toBeVisible();
  // A's own chat panel shows "{B} đã rời cuộc trò chuyện." — close the ended chat first so A is free again
  await expect.poll(async () => (await state(a!.page)).chat?.ended ?? true, { timeout: 5000 }).toBe(true);
  await nameTag(a!.page, bName).click();
  await waitProfile(a!.page, b!.id);
  await expect(boxB.getByText('Đang bận', { exact: true })).toBeVisible({ timeout: 1500 });
  await expect(boxB.getByRole('button', { name: 'Trò chuyện', exact: true })).toHaveCount(0);
  await evidence(a!.page, 'TC-122', 6);
});
