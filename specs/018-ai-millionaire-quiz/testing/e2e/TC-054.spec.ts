import { expect, test } from '@playwright/test';
import { closeOpened, evidence, lifeline, newHv, serverClock, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-9.2] TC-054 Dùng "50:50" khi còn ~5 giây: đồng hồ không dừng, không đặt lại, không tăng', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 10);
  await serverClock(page, 25_000);
  await lifeline(page, 'fifty');
  const timer = page.locator('.quiz-timer');
  await expect.poll(async () => Number(await timer.innerText()), { timeout: 5000 }).toBeLessThanOrEqual(5);
  const a = Number(await timer.innerText());
  await page.waitForTimeout(1500);
  const b = Number(await timer.innerText());
  console.log('timer after 50:50', a, '→', b);
  expect(a).toBeLessThanOrEqual(5);
  expect(b).toBeLessThan(a);
  await evidence(page, 'TC-054', 1);
});
