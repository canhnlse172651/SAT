import { expect, test, type Page } from '@playwright/test';
import { DESKTOP, MAP, TOPIC, closeOpened, evidence, newHv, openMap3d, story, village, waitPhase } from './helpers';

test.afterEach(closeOpened);

const angle0 = (r: number) => Math.abs(Math.atan2(Math.sin(r), Math.cos(r)));

async function backAt(page: Page, id: string, shot: number | string) {
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  await expect.poll(async () => (await village(page).catch(() => ({}))).player?.x, { timeout: 60_000 }).not.toBeUndefined();
  await page.waitForTimeout(500);
  const v = await village(page);
  const d = v.doors[id];
  expect(Math.hypot(v.player.x - d[0], v.player.z - d[1]), `${id}: before the door`).toBeLessThan(1.5);
  expect(angle0(v.player.facing), `${id}: back to the door`).toBeLessThan(0.4);
  expect(v.zoom, `${id}: zoom 50 %`).toBeCloseTo(0.5, 1);
  expect(Math.hypot(v.target[0] - v.player.x, v.target[1] - v.player.z), `${id}: centred`).toBeLessThan(1);
  await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute('data-item'))).toBe(id);
  await evidence(page, 'TC-148', shot);
}

test('[022:AC-2.5] TC-148 "Quay lại" from S31 of "Ga tàu" (after a turn, "Rời đi") and "Sân bay" (building, link) returns before that door', async ({ browser }) => {
  test.setTimeout(600_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  // 1. from "Ga tàu": stage 1, a right answer, "Quay lại" → "Rời đi"
  await openMap3d(page);
  const st = page.locator('.village-label[data-item="station"]');
  await st.focus();
  await page.waitForTimeout(800);
  await st.click();
  await expect(page).toHaveURL(new RegExp(`${TOPIC('ga-tau-san-bay')}$`), { timeout: 60_000 });
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage'], 30_000);
  await page.locator('.conv-option[data-right="true"][data-state="open"]').click({ timeout: 30_000 });
  await expect.poll(async () => (await story(page)).turn, { timeout: 30_000 }).toBeGreaterThanOrEqual(2);
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await page.getByRole('alertdialog', { name: 'Rời câu chuyện?' }).getByRole('button', { name: 'Rời đi' }).click();
  await backAt(page, 'station', 1);
  // 2. from "Sân bay": "Quay lại" before any answer
  const air = page.locator('.village-label[data-item="airport"]');
  await air.focus();
  await page.waitForTimeout(800);
  await air.click();
  await expect(page).toHaveURL(new RegExp(`${TOPIC('san-bay')}$`), { timeout: 60_000 });
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await backAt(page, 'airport', 2);
  // 3. the link
  await page.goto(TOPIC('san-bay'));
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await backAt(page, 'airport', 3);
});
