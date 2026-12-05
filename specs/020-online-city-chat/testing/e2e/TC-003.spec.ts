import { expect, test } from '@playwright/test';
import { SPAWN, city, closeOpened, dismissBoxes, evidence, openCity, player, state, village, waitScene, within } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-1.3] TC-003 B entering the city appears on A at the plaza spawn within 2 s, and in front of "AI là triệu phú" after its lobby', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b] } = await city(browser, ['', '']);
  await openCity(a!.page);
  // 1. B opens S26 from S01 through the tab bar
  await b!.page.goto('/hv');
  await b!.page.getByRole('link', { name: 'Giải trí' }).first().click();
  await within(async () => (await state(b!.page)).connection === 'online', 40_000, 25);
  const ms = await within(async () => !!(await player(a!.page, b!.id)), 5000, 25);
  expect(ms, 'appears on A within 2 s of B being in the city').toBeLessThanOrEqual(2000);
  const p = await player(a!.page, b!.id);
  expect(Math.hypot(p.x - SPAWN.x, p.z - SPAWN.z)).toBeLessThanOrEqual(0.83);
  await waitScene(b!.page);
  await dismissBoxes(b!.page);
  // 2. B enters the "AI là triệu phú" lobby, then "Quay lại bản đồ"
  const door = (await village(b!.page)).doors.quiz as number[];
  await b!.page.locator('.village-label[data-item="quiz"]').click();
  await expect(b!.page).toHaveURL(/ai-la-trieu-phu/, { timeout: 60_000 });
  // (AC-1.4 is TC-004) wait until B is no longer on A before coming back
  await expect.poll(async () => !!(await player(a!.page, b!.id)), { timeout: 20_000 }).toBe(false);
  await b!.page.getByRole('button', { name: 'Quay lại bản đồ' }).click();
  await within(async () => (await state(b!.page)).connection === 'online', 40_000, 25);
  const ms2 = await within(async () => !!(await player(a!.page, b!.id)), 5000, 25);
  expect(ms2).toBeLessThanOrEqual(2000);
  const q = await player(a!.page, b!.id);
  expect(Math.hypot(q.x - door[0]!, q.z - door[1]!), `B at ${q.x},${q.z} vs door ${door}`).toBeLessThanOrEqual(1.7);
  await evidence(a!.page, 'TC-003', 1);
});
