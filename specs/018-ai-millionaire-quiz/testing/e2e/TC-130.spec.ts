import { expect, test } from '@playwright/test';
import { answerUi, betInput, btn, closeOpened, confirmDialog, evidence, levelSelect, newHv, nextUi, quizState, samePerson, startRound, toBet } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

const NOTICE = 'Bạn đang có một lượt chơi chưa kết thúc.';

test('[018:AC-11.9] TC-130 Thẻ B xác nhận cược khi thẻ A đã có lượt: mở lượt của A với thông báo phía trên thanh câu hỏi, giữ tới "Câu tiếp"', async () => {
  const { ctx, page: a } = await newHv({ balance: 200 });
  const { page: b } = await samePerson(ctx, { sameContext: true });
  // tab B: rules, 10, "Đặt cược" → dialog open
  await toBet(b);
  await levelSelect(b).selectOption('1');
  await betInput(b).fill('10');
  await btn(b, 'Đặt cược').click();
  await expect(confirmDialog(b)).toBeVisible();
  // tab A: bet 10, question 1
  await startRound(a, 10);
  const sa = await quizState(a);
  // 1.
  await confirmDialog(b).getByRole('button', { name: 'Xác nhận cược' }).click();
  await expect(b.getByText('Câu 1/20', { exact: true })).toBeVisible({ timeout: 15_000 });
  const notice = b.getByRole('alert').filter({ hasText: NOTICE });
  await expect(notice).toBeVisible();
  const sb = await quizState(b);
  expect(sb.roundId).toBe(sa.roundId);
  expect(sb.i).toBe(0);
  const nBox = await notice.boundingBox();
  const barBox = await b.locator('.quiz-bar').boundingBox();
  console.log('notice y', nBox?.y, 'bar y', barBox?.y);
  expect(nBox!.y + nBox!.height).toBeLessThanOrEqual(barBox!.y + 1);
  await evidence(b, 'TC-130', 1);
  // 2.
  await answerUi(b, true);
  await expect(notice).toBeVisible();
  await evidence(b, 'TC-130', 2);
  // 3.
  await nextUi(b);
  await expect(b.getByText('Câu 2/20', { exact: true })).toBeVisible();
  await expect(b.getByText(NOTICE)).toHaveCount(0);
  await evidence(b, 'TC-130', 3);
});
