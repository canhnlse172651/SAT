import { expect, test } from '@playwright/test';
import { btn, closeOpened, evidence, newHv, playUi, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-10.4] TC-062 Bảng "Kết quả" khi thua', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 100);
  await playUi(page, 'www');
  await btn(page, 'Xem kết quả').click();
  await expect(page.getByRole('heading', { name: 'Bạn đã thua' })).toBeVisible();
  await expect(page.locator('.quiz-result__lines li')).toHaveText(['Dừng ở câu 3/20 · Đúng 0 câu', 'Mất: 100 xu', 'Số dư: 0 xu']);
  await expect(btn(page, 'Chơi lại')).toBeVisible();
  await expect(btn(page, 'Về Trò chơi')).toBeVisible();
  await evidence(page, 'TC-062', 1);
});
