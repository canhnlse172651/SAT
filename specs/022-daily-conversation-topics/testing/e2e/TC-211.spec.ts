import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, openTopic, playStory, youTo } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-15.2] [022:AC-11.11] TC-211 Đi lại & hỏi đường: street corner, taxi stand, metro entrance', async ({ browser }) => {
  test.setTimeout(360_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  // 1. Open S31 (street + crossing, bus shelter, taxi, metro entrance 地铁 with stairs, signpost: picture).
  await openTopic(page, 'di-lai');
  await page.waitForTimeout(1500);
  await evidence(page, 'TC-211', 1);
  // 2. Learn the 3 stages.
  const seen = await playStory(page, 'TC-211', 3);
  expect(seen.talk).toEqual(['Nói chuyện với Người qua đường', 'Nói chuyện với Tài xế', 'Nói chuyện với Nhân viên ga']);
  expect(seen.heads[0]).toContain('Chặng 1/3 · Hỏi đường');
  expect(seen.heads[1]).toContain('Chặng 2/3 · Đi taxi');
  expect(seen.heads[2]).toContain('Chặng 3/3 · Đi tàu điện ngầm');
  expect(youTo(seen.endA[0], 'taxi'), 'chibi at the taxi stand after interlude 1').toBeLessThan(80);
  expect(youTo(seen.endA[1], 'metro'), 'chibi at the metro entrance after interlude 2').toBeLessThan(80);
});
