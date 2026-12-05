import { expect, test } from '@playwright/test';
import { balanceOf, betInput, btn, closeOpened, confirmDialog, evidence, newHv, toBet, transactions } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-4.6] TC-031 Bấm "Xác nhận cược" 3 lần thật nhanh: một lượt, số dư 100 xu', async () => {
  const { page } = await newHv({ balance: 200 });
  await toBet(page);
  await betInput(page).fill('100');
  await btn(page, 'Đặt cược').click();
  const ok = confirmDialog(page).getByRole('button', { name: 'Xác nhận cược' });
  const b = (await ok.boundingBox())!;
  for (let k = 0; k < 3; k++) await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  await expect(page.getByText('Câu 1/20')).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(1500);
  expect(await balanceOf(page)).toBe(100);
  const bets = (await transactions(page)).filter((t) => t.kind === 'quizBet');
  expect(bets).toHaveLength(1);
  await evidence(page, 'TC-031', 1);
});
