import { expect, test } from '@playwright/test';
import { DESKTOP, afterInterlude, closeOpened, evidence, mission, newHv, openTopic, playStage, preset } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-3.6] [023:AC-12.1] TC-100 only Sân bay stages count for "Hoàn thành chủ đề Sân bay"; notice on S31 at 4/4', async ({ browser }) => {
  test.setTimeout(600_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await preset(page, ['bridge', 'street-1@san-bay', 'quiz-5']);
  // 1. S31 Sân bay: stage 1.
  await openTopic(page, 'san-bay');
  await playStage(page);
  await expect.poll(async () => (await mission(page, 'street-1@san-bay')).progress).toBe(1);
  // 2. A stage of Ga tàu: still 1/4.
  await openTopic(page, 'ga-tau-san-bay');
  await playStage(page);
  await afterInterlude(page);
  expect((await mission(page, 'street-1@san-bay')).progress).toBe(1);
  // 3. Sân bay stages 2 – 4.
  await openTopic(page, 'san-bay');
  for (let s = 2; s <= 4; s++) {
    await playStage(page);
    if (s < 4) await afterInterlude(page);
  }
  const t0 = Date.now();
  const notice = page.locator('.mission-notice__text');
  await expect(notice).toHaveText('Hoàn thành nhiệm vụ "Hoàn thành chủ đề Sân bay"! Mở Nhiệm vụ trên bản đồ để nhận +40 xu.', { timeout: 3000 });
  console.log('notice after', Date.now() - t0, 'ms');
  await evidence(page, 'TC-100', 1);
  expect(await mission(page, 'street-1@san-bay')).toMatchObject({ progress: 4, target: 4, state: 'done' });
});
