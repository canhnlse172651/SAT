import { expect, test } from '@playwright/test';
import { balanceOf, closeOpened, evidence, newHv, quitUi, startRound, transactions } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-11.2] TC-066 Xác nhận "Dừng chơi": thua, không hoàn xu, "Kết quả" với "Mất: 40 xu" và ôn lại từ', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 40);
  await quitUi(page);
  await expect(page.getByRole('heading', { name: 'Bạn đã thua' })).toBeVisible();
  await expect(page.getByText('Mất: 40 xu', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Ôn lại từ trong lượt' })).toBeVisible();
  expect(await balanceOf(page)).toBe(60);
  expect((await transactions(page)).filter((t) => t.kind === 'quizWin' || (t.kind === 'quizBet' && t.amount > 0))).toHaveLength(0);
  await evidence(page, 'TC-066', 1);
});
