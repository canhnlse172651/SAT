import { expect, test } from '@playwright/test';
import { HD, POINTS, closeOpened, enterHall, evidence, near, newHv, openTemple, sitOn, tapWorld, temple, waitYou, veilSpan, watchVeil } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-4.4] TC-024 "Ra sân chùa" while kneeling: stands up, walks to the door, dims ≤ 1 s, back in "Sân chùa"', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: HD });
  await openTemple(page);
  await enterHall(page);
  // Đang ngồi trên bồ đoàn
  await sitOn(page, 20);
  expect((await temple(page)).you?.pose).toBe('kneel');
  await watchVeil(page);
  // 1. Chọn "Ra sân chùa" (the kneeling panel has "Đứng dậy"; "Ra sân chùa" shows once standing)
  const exit = page.getByRole('button', { name: 'Ra sân chùa' });
  const shown = await exit.isVisible();
  console.log('"Ra sân chùa" shown while kneeling:', shown);
  await evidence(page, 'TC-024', 1);
  expect.soft(shown, '"Ra sân chùa" offered while kneeling').toBe(true);
  if (shown) await exit.click();
  else {
    // the other way of AC-4.4: tap the hall's door (it stands the chibi up first)
    await tapWorld(page, { x: POINTS.hallIn.x, z: 6.6 });
  }
  await waitYou(page, (s) => s.you?.pose === 'run' || s.you?.pose === 'stand', 5_000);
  await waitYou(page, (s) => s.area === 'court' && near(s.you, POINTS.hallOut, 0.3), 25_000);
  await expect(page.locator('.temple-bar__area')).toHaveText('Sân chùa');
  await page.waitForTimeout(1200);
  const v = await veilSpan(page);
  expect(v.max).toBeGreaterThan(0.3);
  expect(v.span).toBeLessThanOrEqual(1000);
  await evidence(page, 'TC-024', 2);
});
