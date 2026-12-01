import { expect, test } from '@playwright/test';
import { CUSHIONS, HALL_X, HD, closeOpened, enterHall, evidence, near, newHv, openTemple, sitOn, tapWorld, temple, waitStill, waitYou } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-6.4] TC-035 while kneeling, tapping the floor stands up and walks there; tapping another free cushion moves there and kneels', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: HD });
  await openTemple(page);
  await enterHall(page);
  await sitOn(page, 2);
  // 1. Chạm một điểm sàn
  const floor = { x: HALL_X - 5.5, z: 5.0 };
  await tapWorld(page, floor);
  await waitYou(page, (s) => s.you?.pose === 'run', 5_000);
  const s1 = await waitStill(page);
  expect(s1.you?.pose).toBe('stand');
  expect(near(s1.you, floor, 0.35)).toBe(true);
  await evidence(page, 'TC-035', 1);
  // 2. Ngồi lại, chạm bồ đoàn trống khác
  await sitOn(page, 2);
  const other = CUSHIONS[22]!;
  await tapWorld(page, other);
  await waitYou(page, (s) => s.you?.pose === 'run', 5_000);
  await waitYou(page, (s) => s.you?.pose === 'kneel' && near(s.you, other, 0.1), 30_000);
  await expect(page.getByRole('button', { name: 'Đứng dậy' })).toBeVisible();
  await evidence(page, 'TC-035', 2);
  expect((await temple(page)).you?.pose).toBe('kneel');
});
