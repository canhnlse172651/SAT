import { expect, test } from '@playwright/test';
import { city, closeOpened, evidence, onlineButton, openCity, player, playersDialog, toGazebo } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-3.2] TC-014 "Người chơi online" lists the others (not A), the near one first with "Ở gần", then by Họ tên A→Z, with "Trò chuyện" / "Đi tới" / "Chặn"', async ({ browser }) => {
  test.setTimeout(240_000);
  // names chosen so that A→Z order and nearness disagree: B = "Âu Văn An" (far), C = "Vũ Thị Yến" (near A), D = "Bùi Minh" (far)
  const { hvs: [a, b, c, d] } = await city(browser, ['Lê Văn A', 'Âu Văn An', 'Vũ Thị Yến', 'Bùi Minh']);
  for (const hv of [a!, b!, c!, d!]) await openCity(hv.page);
  await toGazebo(b!.page);
  await toGazebo(d!.page);
  await expect.poll(async () => (await player(a!.page, b!.id))?.near).toBe(false);
  await expect.poll(async () => (await player(a!.page, c!.id))?.near).toBe(true);
  await onlineButton(a!.page).click();
  const dlg = playersDialog(a!.page);
  await expect(dlg).toBeVisible();
  const rows = dlg.locator('[data-player]');
  await expect(rows).toHaveCount(3);
  const ids = await rows.evaluateAll((els) => els.map((e) => e.getAttribute('data-player')));
  expect(ids).toEqual([c!.id, b!.id, d!.id]);
  await expect(dlg.getByText('Lê Văn A', { exact: true })).toHaveCount(0);
  const near = rows.nth(0);
  await expect(near.getByText('Ở gần', { exact: true })).toBeVisible();
  await expect(near.getByRole('button', { name: 'Trò chuyện', exact: true })).toBeVisible();
  await expect(near.getByRole('button', { name: 'Đi tới' })).toHaveCount(0);
  await expect(near.getByRole('button', { name: 'Chặn', exact: true })).toBeVisible();
  for (const i of [1, 2]) {
    const r = rows.nth(i);
    await expect(r.getByText('Ở gần', { exact: true })).toHaveCount(0);
    await expect(r.getByRole('button', { name: 'Đi tới' })).toBeVisible();
    await expect(r.getByRole('button', { name: 'Chặn', exact: true })).toBeVisible();
  }
  await evidence(a!.page, 'TC-014', 1);
});
