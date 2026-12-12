import { expect, test } from '@playwright/test';
import { btn, closeOpened, evidence, newHv, playUi, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 300_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-10.3] TC-061 Bảng "Kết quả" khi thắng', async () => {
  const { page } = await newHv({ balance: 1000 });
  await startRound(page, 100);
  await playUi(page, 'ww' + 'r'.repeat(18));
  await btn(page, 'Xem kết quả').click();
  await expect(page.getByRole('heading', { name: 'Bạn đã thắng!' })).toBeVisible();
  const lines = page.locator('.quiz-result__lines li');
  await expect(lines).toHaveText(['Đúng 18/20 câu', 'Cược: 100 xu', 'Nhận: 300 xu (lãi 200 xu)', 'Số dư mới: 1.200 xu']);
  await expect(btn(page, 'Chơi lại')).toBeVisible();
  await expect(btn(page, 'Về Trò chơi')).toBeVisible();
  await evidence(page, 'TC-061', 1);
});
