import { expect, test } from '@playwright/test';
import { answerUi, btn, closeOpened, evidence, key, makeWords, newHv, nextUi, openS25, placeBet, quizState, stepChip, words } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 300_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-5.5] TC-037 Âm thanh không phát được: câu nghe đổi thành "Chọn chữ Hán của: {nghĩa}" trong ≤ 2 giây, đồng hồ 30 giây từ lúc đổi', async () => {
  const h = await newHv({ vocab: false, balance: 100 });
  const list = makeWords(1, 30, { audio: true });
  await words(h.gvPage, list, true);
  const page = h.page;
  await page.route('**/api/files/**', (r) => r.abort());
  await openS25(page);
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  await page.getByRole('button', { name: 'Âm thanh' }).first().click();
  for (let k = 0; k < 8; k++) await btn(page, 'Tiếp').click();
  await placeBet(page, 10);
  const k = await key(page);
  const at = k.questions.findIndex((q) => q.type === 'listenToHanzi');
  expect(at, JSON.stringify(k.questions.map((q) => q.type))).toBeGreaterThanOrEqual(0);
  for (let i = 0; i < at; i++) {
    await expect.poll(async () => (await quizState(page)).remainingMs, { timeout: 10_000 }).not.toBeNull();
    await answerUi(page, true);
    await nextUi(page);
  }
  const t0 = Date.now();
  await expect.poll(async () => (await quizState(page)).remainingMs, { timeout: 10_000 }).not.toBeNull();
  const ms = Date.now() - t0;
  const word = list.find((w) => w.hanzi === k.questions[at]!.hanzi)!;
  await expect(page.locator('.quiz-bar')).toHaveText(`Chọn chữ Hán của: ${word.meaning}`);
  const rem = (await quizState(page)).remainingMs;
  console.log('switched after', ms, 'ms; remainingMs', rem);
  expect(ms).toBeLessThanOrEqual(2500);
  expect(rem).toBeGreaterThanOrEqual(28_500);
  expect(rem).toBeLessThanOrEqual(30_000);
  await evidence(page, 'TC-037', 1);
});
