import { expect, test } from '@playwright/test';
import { answerUi, btn, closeOpened, evidence, makeWords, newHv, nextUi, openS25, placeBet, rulesThrough, serverClock, stepChip, words } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 300_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-13.3] TC-085 Âm thanh tắt: không âm nào phát', async () => {
  const h = await newHv({ vocab: false, balance: 100 });
  await words(h.gvPage, makeWords(1, 30, { audio: true }), true);
  const page = h.page;
  const audioReq: string[] = [];
  page.on('request', (r) => {
    if (r.url().includes('/api/files/')) audioReq.push(r.url());
  });
  await openS25(page);
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  await expect(page.getByRole('button', { name: 'Âm thanh' })).toHaveAttribute('aria-pressed', 'false');
  await rulesThrough(page);
  await placeBet(page, 10);
  await answerUi(page, true);
  await nextUi(page);
  await answerUi(page, false);
  await nextUi(page);
  await serverClock(page, 31_000);
  await expect(page.locator('.quiz-bar')).toContainText('Hết giờ!', { timeout: 45_000 });
  await nextUi(page);
  await answerUi(page, false);
  await expect(btn(page, 'Xem kết quả')).toBeVisible();
  await page.waitForTimeout(500);
  const played: string[] = await page.evaluate(() => (window as Window & { __quizSound?: string[] }).__quizSound ?? []);
  expect(played).toEqual([]);
  expect(audioReq).toEqual([]);
  await evidence(page, 'TC-085', 1);
});
