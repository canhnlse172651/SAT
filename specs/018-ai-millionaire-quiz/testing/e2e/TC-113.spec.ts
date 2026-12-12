import { expect, test } from '@playwright/test';
import { api, apiBet, apiSeq, btn, closeOpened, evidence, newHv, nextUi, openS25, playUi, transactions } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-17.2] [018:AC-10.2] TC-113 Bỏ qua câu 1 rồi đúng câu 2 – 20: thắng với 19 đúng, 0 sai, ví +150 một lần, "Đúng 19/20 câu"', async () => {
  const { page } = await newHv({ balance: 100 });
  const r = await apiBet(page, 50);
  // skip 1, right 2 – 19 through the API; question 20 on S25 to read "Kết quả"
  await apiSeq(page, r.body.roundId, 0, 's' + 'r'.repeat(18));
  await openS25(page);
  await expect(page.getByText('Câu 19/20', { exact: true })).toBeVisible({ timeout: 20_000 });
  await nextUi(page); // waits until question 20 is shown before answering (race fixed 2026-12-05)
  await playUi(page, 'r');
  const end = (await api(page, 'GET', '/api/game/quiz?open=1')).round ?? null;
  const tx = (await transactions(page)).filter((t) => t.kind === 'quizWin');
  expect(tx.map((t) => t.amount)).toEqual([150]);
  expect(tx[0].balanceAfter).toBe(200);
  await btn(page, 'Xem kết quả').click();
  await expect(page.getByRole('heading', { name: 'Bạn đã thắng!' })).toBeVisible();
  await expect(page.getByText('Đúng 19/20 câu', { exact: true })).toBeVisible();
  console.log('lobby round after end', end ? `${end.status} r${end.right} w${end.wrong}` : null);
  await evidence(page, 'TC-113', 1);
});
