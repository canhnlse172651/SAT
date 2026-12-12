import { expect, test } from '@playwright/test';
import { DESKTOP, MAP, closeOpened, evidence, newHv, story, village, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-14.6] TC-091 "Rời câu chuyện?" — "Ở lại" keeps the place, "Rời đi" goes to the Nhà hàng door', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  await page.locator('.conv-option[data-right="true"][data-state="open"]').click({ timeout: 30_000 });
  await expect.poll(async () => (await story(page)).turn, { timeout: 30_000 }).toBeGreaterThanOrEqual(2);
  const before = await story(page);
  await page.getByRole('button', { name: 'Quay lại' }).click();
  const dlg = page.getByRole('alertdialog').or(page.getByRole('dialog')).first();
  await expect(dlg.getByText('Rời câu chuyện?')).toBeVisible();
  await expect(dlg.getByText('Phần đang học của chặng này sẽ không được lưu. Các chặng đã xong vẫn được giữ.')).toBeVisible();
  await expect(dlg.getByRole('button', { name: 'Ở lại' })).toBeVisible();
  await expect(dlg.getByRole('button', { name: 'Rời đi' })).toBeVisible();
  await evidence(page, 'TC-091', 1);
  await dlg.getByRole('button', { name: 'Ở lại' }).click();
  await expect(dlg).toHaveCount(0);
  const after = await story(page);
  expect(after.stage).toBe(before.stage);
  expect(after.turn).toBe(before.turn);
  expect(after.phase).toBe('stage');
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await page.getByRole('alertdialog').or(page.getByRole('dialog')).first().getByRole('button', { name: 'Rời đi' }).click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  await expect.poll(async () => (await village(page).catch(() => ({}))).player?.x, { timeout: 60_000 }).not.toBeUndefined();
  const v = await village(page);
  const door = v.doors.conv1;
  expect(Math.hypot(v.player.x - door[0], v.player.z - door[1])).toBeLessThan(1.5);
  await evidence(page, 'TC-091', 2);
});
