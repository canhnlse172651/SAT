import { expect, test } from '@playwright/test';
import { btn, closeOpened, evidence, newHv, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-16.3] TC-107 Đồng hồ vẫn hiển thị và giảm ~3 giây khi hộp "Trợ giúp" mở', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 10);
  await btn(page, 'Trợ giúp').click();
  await expect(page.getByRole('dialog', { name: 'Trợ giúp' })).toBeVisible();
  const timer = page.locator('.quiz-timer');
  await expect(timer).toBeVisible();
  const t1 = Number(await timer.innerText());
  await page.waitForTimeout(3000);
  await expect(timer).toBeVisible();
  const t2 = Number(await timer.innerText());
  console.log('timer', t1, '→', t2);
  expect(t1 - t2).toBeGreaterThanOrEqual(2);
  expect(t1 - t2).toBeLessThanOrEqual(4);
  await evidence(page, 'TC-107', 1);
});
