import { expect, test } from '@playwright/test';
import { btn, closeOpened, evidence, newHv, openS25, placeBet, playUi, rulesThrough, stepChip } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-13.1] TC-083 Thiết bị mới: "Âm thanh" tắt trên "Thể lệ", "Đặt cược", câu hỏi, "Kết quả"', async () => {
  const { page } = await newHv({ balance: 100 });
  await page.goto('/giai-tri');
  await page.evaluate(() => localStorage.removeItem('sat.quiz.sound'));
  await openS25(page);
  const sound = page.getByRole('button', { name: 'Âm thanh' });
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await rulesThrough(page);
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await placeBet(page, 10);
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await playUi(page, 'www');
  await btn(page, 'Xem kết quả').click();
  await expect(page.getByRole('heading', { name: 'Bạn đã thua' })).toBeVisible();
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await evidence(page, 'TC-083', 1);
});
