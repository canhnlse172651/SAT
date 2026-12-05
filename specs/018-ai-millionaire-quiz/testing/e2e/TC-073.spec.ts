import { expect, test } from '@playwright/test';
import { balanceOf, betInput, btn, closeOpened, confirmDialog, evidence, newHv, placeBet, quizState, samePerson, toBet, transactions } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-11.7] TC-073 Thẻ B xác nhận cược khi thẻ A đang có lượt: "Bạn đang có một lượt chơi chưa kết thúc.", mở lượt của thẻ A', async () => {
  const h = await newHv({ balance: 200 });
  const b = await samePerson(h.ctx, { sameContext: true });
  await toBet(b.page);
  await betInput(b.page).fill('50');
  await btn(b.page, 'Đặt cược').click();
  await expect(confirmDialog(b.page)).toBeVisible();
  await h.page.bringToFront();
  await toBet(h.page);
  await placeBet(h.page, 100);
  const roundA = (await quizState(h.page)).roundId;
  await b.page.bringToFront();
  await confirmDialog(b.page).getByRole('button', { name: 'Xác nhận cược' }).click();
  await expect(b.page.getByText('Bạn đang có một lượt chơi chưa kết thúc.')).toBeVisible({ timeout: 15_000 });
  await evidence(b.page, 'TC-073', 1);
  expect(await balanceOf(b.page)).toBe(100);
  expect((await transactions(b.page)).filter((t) => t.kind === 'quizBet')).toHaveLength(1);
  await expect.poll(async () => (await quizState(b.page)).roundId, { timeout: 15_000 }).toBe(roundA);
  await expect(b.page.getByText('Câu 1/20', { exact: true })).toBeVisible();
  await evidence(b.page, 'TC-073', 2);
});
