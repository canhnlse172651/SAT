import { expect, test } from '@playwright/test';
import { DESKTOP, MAP, TOPIC, closeOpened, evidence, openMap3d, seedHv, village } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-3.6] TC-020 "Quay lại" / browser back from S31 return to the Khách sạn door at once, no question', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  const atDoor = async (shot: string) => {
    await expect(page).toHaveURL(new RegExp(`${MAP}$`));
    await expect.poll(async () => (await village(page).catch(() => ({}))).player?.x, { timeout: 60_000 }).not.toBeUndefined();
    const v = await village(page);
    const d = v.doors.conv2;
    expect(Math.hypot(v.player.x - d[0], v.player.z - d[1])).toBeLessThan(1.5);
    await evidence(page, 'TC-020', shot);
  };
  // 1. S29 bookmark → "Quay lại"
  await page.goto(TOPIC('khach-san'));
  await expect(page.locator('[data-screen="S31"]')).toBeVisible();
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await atDoor('1');
  // 2. S26 → building → browser back
  await openMap3d(page);
  await page.locator('.village-label[data-item="conv2"]').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`${TOPIC('khach-san')}$`), { timeout: 30_000 });
  await expect(page.locator('[data-screen="S31"]')).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await atDoor('2');
});
