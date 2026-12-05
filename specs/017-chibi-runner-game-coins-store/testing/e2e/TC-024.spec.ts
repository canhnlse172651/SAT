import { expect, test } from '@playwright/test';
import { closeOpened, evidence, gameState, newHv, start3d } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-4.1] TC-024 HV chưa lưu nhân vật: nhân vật mặc định chạy trên ba làn', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await start3d(page);
  await page.clock.runFor(1500);
  await page.waitForTimeout(300);
  expect((await gameState(page)).phase).toBe('running');
  // nhân vật mặc định (011) trên đường ba làn: nhận định bằng ảnh chụp
  await evidence(page, 'TC-024');
});
