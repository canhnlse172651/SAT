import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, mission, newHv, openTopic, playStage, preset } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-3.1] TC-014 a Nhà hàng stage does not count for "Hoàn thành chủ đề Khách sạn"; the Khách sạn stage does → 1/5', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await preset(page, ['topic@khach-san', 'temple', 'run-1']);
  // 1. S31 Nhà hàng, stage 1
  await openTopic(page, 'nha-hang');
  await playStage(page);
  await page.waitForTimeout(1500);
  expect(await mission(page, 'topic@khach-san')).toMatchObject({ progress: 0 });
  // 2. S31 Khách sạn, stage 1
  await openTopic(page, 'khach-san');
  await playStage(page);
  // 3. GET
  await expect.poll(async () => (await mission(page, 'topic@khach-san')).progress, { timeout: 5000 }).toBe(1);
  expect(await mission(page, 'topic@khach-san')).toMatchObject({ progress: 1, target: 5, state: 'doing' });
  await evidence(page, 'TC-014', 1);
});
