import { expect, test } from '@playwright/test';
import { CUSHIONS, HALL_X, HD, closeOpened, inHall, evidence, near, newHv, openTemple, temple, waitYou, walkTo } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-6.1] TC-032 "Ngồi vào bồ đoàn" sits on the free cushion nearest the chibi', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: HD });
  await openTemple(page);
  await inHall(page);
  // Đứng cạnh hàng sau: just behind the back row, right side
  await walkTo(page, { x: HALL_X + 3.4, z: 4.4 }, 0.5);
  const at = (await temple(page)).you!;
  const nearest = [...CUSHIONS].sort((a, b) => Math.hypot(a.x - at.x, a.z - at.z) - Math.hypot(b.x - at.x, b.z - at.z))[0]!;
  // 1. Chọn "Ngồi vào bồ đoàn"
  await page.getByRole('button', { name: 'Ngồi vào bồ đoàn' }).click();
  await waitYou(page, (s) => s.you?.pose === 'kneel', 30_000);
  const s = await temple(page);
  console.log('from', JSON.stringify(at), 'nearest', nearest.id, 'sat at', JSON.stringify(s.you));
  // a cushion at the smallest distance (two cushions can be equally near — 2026-12-08: x = 43.0 lay midway between 22 and 23)
  const d = (c: { x: number; z: number }) => Math.hypot(c.x - at.x, c.z - at.z);
  const sat = CUSHIONS.find((c) => near(s.you, c, 0.1));
  expect(sat, 'sat on a cushion').toBeTruthy();
  expect(d(sat!) - d(nearest)).toBeLessThanOrEqual(0.05);
  await evidence(page, 'TC-032', 1);
});
