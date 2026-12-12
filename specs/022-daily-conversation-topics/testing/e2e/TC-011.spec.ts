import { expect, test } from '@playwright/test';
import { DESKTOP, MAP, TOPIC, closeOpened, evidence, openMap, openMap3d, seedHv, village } from './helpers';

test.afterEach(closeOpened);

const angle0 = (r: number) => Math.abs(Math.atan2(Math.sin(r), Math.cos(r)));

test('[022:AC-2.5] TC-011 "Quay lại" returns to the door of the screen\'s topic, back to the door, zoom 50 %, focused', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  const check = async (id: string, shot: number | string) => {
    await expect(page).toHaveURL(new RegExp(`${MAP}$`));
    await expect.poll(async () => (await village(page).catch(() => ({}))).player?.x, { timeout: 60_000 }).not.toBeUndefined();
    await page.waitForTimeout(500);
    const v = await village(page);
    const d = v.doors[id];
    expect(Math.hypot(v.player.x - d[0], v.player.z - d[1]), `${id}: before the door`).toBeLessThan(1.5);
    expect(angle0(v.player.facing), `${id}: back to the door (facing the street, +z)`).toBeLessThan(0.4);
    expect(v.zoom, `${id}: zoom 50 %`).toBeCloseTo(0.5, 1);
    expect(Math.hypot(v.target[0] - v.player.x, v.target[1] - v.player.z), `${id}: centred`).toBeLessThan(1);
    await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute('data-item'))).toBe(id);
    await expect(page.locator(`[data-item="${id}"] .village-label__count`)).toHaveText(/^Hôm nay \d\/\d$/);
    await evidence(page, 'TC-011', shot);
  };
  // 1. from the Khách sạn building
  await openMap3d(page);
  const name = page.locator('.village-label[data-item="conv2"]');
  await name.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`${TOPIC('khach-san')}$`), { timeout: 30_000 });
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await check('conv2', 1);
  // 2. direct link to Sân bay
  await page.goto(TOPIC('san-bay'));
  await expect(page.locator('[data-screen="S31"]')).toBeVisible();
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await check('airport', 2);
  // 3. direct link to Ga tàu
  await page.goto(TOPIC('ga-tau-san-bay'));
  await expect(page.locator('[data-screen="S31"]')).toBeVisible();
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await check('station', 3);
});

test('[022:AC-2.5] TC-011 (bước 4) from the "Ga tàu" item of the equivalent list back to the focused item', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await openMap3d(page);
  const item = page.locator('.village-label[data-item="station"]');
  await item.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`${TOPIC('ga-tau-san-bay')}$`));
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute('data-item'))).toBe('station');
  await expect(page.locator('.village-label[data-item="station"] .village-label__count')).toHaveText(/^Hôm nay \d\/3$/);
  await evidence(page, 'TC-011', 4);
});
