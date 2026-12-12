import { expect, test } from '@playwright/test';
import { answerBtn, closeOpened, evidence, key, newHv, serverClock, startRound, voc30Words } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-7.4] TC-046 Hết giờ: "Hết giờ!", đáp án đúng tô màu, dòng từ, "Sai 1/2", không chọn được đáp án', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 10);
  await serverClock(page, 31_000);
  await expect(page.locator('.quiz-timer')).toHaveText('0', { timeout: 40_000 });
  const k = await key(page);
  const c = k.questions[0]!.correct;
  const w = voc30Words().find((x) => x.hanzi === k.questions[0]!.hanzi)!;
  await expect(page.locator('.quiz-bar')).toHaveText(`Hết giờ! ${w.hanzi} · ${w.pinyin} · ${w.meaning}`, { timeout: 15_000 });
  await expect(answerBtn(page, c)).toHaveClass(/quiz-answer--right/);
  await expect(page.getByText('Sai 1/2', { exact: true })).toBeVisible();
  for (let x = 0; x < 4; x++) await expect(answerBtn(page, x)).toBeDisabled();
  await evidence(page, 'TC-046', 1);
});
