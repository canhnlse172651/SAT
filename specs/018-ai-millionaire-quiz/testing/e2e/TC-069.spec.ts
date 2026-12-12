import { expect, test } from '@playwright/test';
import { LOBBY, apiBet, apiNext, apiSeq, closeOpened, evidence, mcBubble, newHv, openMap, openQuizFromList, quizState, samePerson, serverClock, stepChip } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-11.4] TC-069 Chơi tiếp ở thiết bị khác qua S26 → sảnh chờ → "Vào chơi": câu 6 còn ≈ 18 giây, lời chào lại', async () => {
  const h = await newHv({ balance: 100 });
  const r = await apiBet(h.page, 10);
  await apiSeq(h.page, r.body.roundId, 0, 'rrrrr');
  // the other browser of the same HV: S26 → "AI là triệu phú" → lobby (loaded before question 6 starts, so only the
  // 12 s of the precondition pass on question 6)
  const other = await samePerson(h.ctx);
  await openMap(other.page);
  await openQuizFromList(other.page);
  await expect(other.page).toHaveURL(new RegExp(`${LOBBY}$`), { timeout: 20_000 });
  await expect(other.page.getByRole('button', { name: 'Vào chơi' })).toBeEnabled({ timeout: 20_000 });
  await apiNext(h.page, r.body.roundId);
  await serverClock(h.page, 12_000);
  const t0 = Date.now();
  await other.page.getByRole('button', { name: 'Vào chơi' }).click();
  await expect(other.page.getByText('Câu 6/20', { exact: true })).toBeVisible({ timeout: 20_000 });
  await expect(stepChip(other.page)).toHaveCount(0);
  await expect(other.page.getByRole('heading', { name: 'Đặt cược' })).toHaveCount(0);
  const rem = (await quizState(other.page)).remainingMs;
  console.log('remainingMs', rem, 'real ms since advance', Date.now() - t0);
  expect(rem).toBeGreaterThanOrEqual(16_500);
  expect(rem).toBeLessThanOrEqual(18_500);
  await expect(mcBubble(other.page)).toHaveText('Chào mừng bạn quay lại! Chúng ta tiếp tục nhé.');
  await evidence(other.page, 'TC-069', 1);
});
