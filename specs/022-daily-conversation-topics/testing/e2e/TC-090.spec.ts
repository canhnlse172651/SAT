import { expect, test } from '@playwright/test';
import { DESKTOP, MAP, closeOpened, evidence, newHv, openMap3d, village, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-14.5] TC-090 back before any right answer: S26 at once, no question', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  const open = async () => {
    await openMap3d(page);
    await page.locator('.village-label[data-item="conv1"]').focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/giai-tri\/nha-hang$/, { timeout: 30_000 });
    await waitPhase(page, ['await']);
  };
  const atDoor = async () => {
    await expect(page).toHaveURL(new RegExp(`${MAP}$`));
    await expect(page.getByRole('alertdialog')).toHaveCount(0);
    await expect.poll(async () => (await village(page).catch(() => ({}))).player?.x, { timeout: 60_000 }).not.toBeUndefined();
    const v = await village(page);
    const door = v.doors.conv1;
    expect(Math.hypot(v.player.x - door[0], v.player.z - door[1])).toBeLessThan(1.5);
  };
  await open();
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await atDoor();
  await evidence(page, 'TC-090', 1);
  await open();
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  await expect(page.locator('.conv-option[data-state="open"]').first()).toBeVisible({ timeout: 30_000 });
  await page.goBack();
  await atDoor();
  await evidence(page, 'TC-090', 2);
});
