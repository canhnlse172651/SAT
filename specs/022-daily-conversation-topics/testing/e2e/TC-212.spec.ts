import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, openTopic, playStory, youTo } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-15.2] [022:AC-11.11] TC-212 Bệnh viện & nhà thuốc: registration, waiting benches, clinic, pharmacy', async ({ browser }) => {
  test.setTimeout(360_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  // 1. Open S31 (挂号 desk, benches with patients, open clinic with desk + bed, pharmacy green cross 药店, ambulance: picture).
  await openTopic(page, 'benh-vien');
  await page.waitForTimeout(1500);
  await evidence(page, 'TC-212', 1);
  // 2. Learn the 3 stages; history of stage 3.
  const seen = await playStory(page, 'TC-212', 3);
  expect(seen.talk[1]).toBe('Nói chuyện với Bác sĩ');
  expect(youTo(seen.endA[0], 'bench'), 'chibi on the waiting benches after interlude 1').toBeLessThan(80);
  expect(seen.heads[2]).toContain('Chặng 3/3 · Mua thuốc');
  for (const line of ['我感冒了，有点儿头疼。', '有点儿发烧。', '这个药不错，治感冒的。']) expect(seen.history[2]).toContain(line);
});
