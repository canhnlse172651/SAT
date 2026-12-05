import { expect, test } from '@playwright/test';
import { btn, closeOpened, evidence, newHv, openS25, placeBet, playUi, rulesThrough, stepChip } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-16.1] TC-105 Nút "Trợ giúp" chỉ có ở bảng câu hỏi, góc trên bên phải cạnh đồng hồ', async () => {
  const { page } = await newHv({ balance: 100 });
  await openS25(page);
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  await expect(btn(page, 'Trợ giúp')).toHaveCount(0);
  await rulesThrough(page);
  await expect(btn(page, 'Trợ giúp')).toHaveCount(0);
  await placeBet(page, 50);
  const help = (await btn(page, 'Trợ giúp').boundingBox())!;
  const timer = (await page.locator('.quiz-timer').boundingBox())!;
  const panel = (await page.locator('.quiz__panel').boundingBox())!;
  expect(help.x + help.width).toBeGreaterThan(panel.x + panel.width * 0.75);
  expect(help.y).toBeLessThan(panel.y + panel.height * 0.25);
  expect(Math.abs(help.y + help.height / 2 - (timer.y + timer.height / 2))).toBeLessThan(help.height);
  expect(help.x).toBeGreaterThan(timer.x);
  await evidence(page, 'TC-105', 1);
  await playUi(page, 'www');
  await btn(page, 'Xem kết quả').click();
  await expect(page.getByRole('heading', { name: 'Bạn đã thua' })).toBeVisible();
  await expect(btn(page, 'Trợ giúp')).toHaveCount(0);
  await evidence(page, 'TC-105', 2);
});
