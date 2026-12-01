import { expect, test } from '@playwright/test';
import { MAP, PHONE, closeOpened, evidence, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-3.2] TC-017 "Chỉ đường" → "Chùa" walks to the temple door, highlighted, stops facing the gate, S32 stays closed', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await openMap(page);
  // 1. "Chỉ đường" → "Chùa"
  await page.getByRole('button', { name: 'Chỉ đường' }).click();
  await page.getByRole('menuitem', { name: 'Chùa' }).click();
  await expect(page.getByRole('menu', { name: 'Chỉ đường' })).toHaveCount(0);
  const door = (await village(page)).doors.temple;
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 10_000 }).toBe(true);
  let v = await village(page);
  // target marker at the temple door, the building highlighted while walking
  expect(v.goal).toEqual({ x: door[0], z: door[1] });
  expect(v.highlight).toBe('temple');
  await evidence(page, 'TC-017', 1);
  const seen = new Set<string | null>();
  while ((v = await village(page)).player.walking) {
    seen.add(v.highlight);
    await page.waitForTimeout(300);
  }
  expect([...seen]).toEqual(['temple']);
  // arrived: stopped at the door, facing the gate (west, heading −π/2), S32 not opened
  await page.waitForTimeout(1500);
  v = await village(page);
  expect(v.player.x).toBeCloseTo(door[0], 1);
  expect(v.player.z).toBeCloseTo(door[1], 1);
  expect(Math.abs(v.player.facing + Math.PI / 2)).toBeLessThan(0.2);
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  await expect(page.locator('[data-screen="S32"]')).toHaveCount(0);
  await evidence(page, 'TC-017', 2);
});
