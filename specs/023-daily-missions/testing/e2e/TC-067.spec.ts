import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, mission, newHv, openMap, openPanel, preset, row, toDoor, village } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-13.4] TC-067 reduced motion: "Đi tới" of the temple mission puts the chibi at the "Chùa" door at once, no steps, S32 not opened, still 0/2', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP, reducedMotion: 'reduce' });
  await preset(page, ['topic@nha-hang', 'temple', 'run-1']);
  await openMap(page);
  await openPanel(page);
  await row(page, 'temple').getByRole('button', { name: 'Đi tới' }).click();
  const seen: { walking: boolean; d: number }[] = [];
  for (let k = 0; k < 10; k++) {
    const v = await village(page);
    seen.push({ walking: v.player.walking, d: await toDoor(page, 'temple') });
    await page.waitForTimeout(100);
  }
  console.log(JSON.stringify(seen));
  expect(seen.some((s) => s.walking)).toBe(false);
  expect(seen[0]!.d).toBeLessThan(2);
  const v = await village(page);
  console.log('player', JSON.stringify(v.player), 'door', JSON.stringify(v.doors.temple));
  await page.waitForTimeout(800);
  await expect(page).toHaveURL(/\/giai-tri$/);
  await expect(page.locator('[data-screen="S32"]')).toHaveCount(0);
  expect(await mission(page, 'temple')).toMatchObject({ progress: 0, target: 2 });
  await evidence(page, 'TC-067', 1);
});
