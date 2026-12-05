import { expect, test } from '@playwright/test';
import { LETTERS, answerBtn, btn, closeOpened, evidence, key, lifeline, mcBubble, newHv, startRound, voc30Words } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-17.1] TC-111 "50:50" rồi "Bỏ qua câu hỏi" ở câu 1: câu kết thúc "Bỏ qua", đáp án đúng tô màu, dòng từ, lời MC; cả hai "Đã dùng"', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 50);
  await lifeline(page, 'fifty');
  await lifeline(page, 'skip');
  await expect(page.getByRole('dialog', { name: 'Trợ giúp' })).toHaveCount(0);
  const k = await key(page);
  const c = k.questions[0]!.correct;
  const w = voc30Words().find((x) => x.hanzi === k.questions[0]!.hanzi)!;
  await expect(page.locator('.quiz-bar')).toHaveText(`Bỏ qua ${w.hanzi} · ${w.pinyin} · ${w.meaning}`);
  await expect(answerBtn(page, c)).toHaveClass(/quiz-answer--right/);
  const t = await page.locator('.quiz-timer').innerText();
  await page.waitForTimeout(1500);
  expect(await page.locator('.quiz-timer').innerText()).toBe(t);
  await expect(answerBtn(page, c)).toBeDisabled();
  await expect(mcBubble(page)).toHaveText(`Chúng ta bỏ qua câu này. Đáp án đúng là ${LETTERS[c]}.`);
  await evidence(page, 'TC-111', 1);
  await btn(page, 'Trợ giúp').click();
  const d = page.getByRole('dialog', { name: 'Trợ giúp' });
  await expect(d.locator('button[data-lifeline="fifty"]')).toContainText('Đã dùng');
  await expect(d.locator('button[data-lifeline="skip"]')).toContainText('Đã dùng');
  await evidence(page, 'TC-111', 2);
});
