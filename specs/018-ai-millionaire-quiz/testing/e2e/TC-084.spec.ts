import { expect, test } from '@playwright/test';
import { answerUi, btn, closeOpened, evidence, key, makeWords, newHv, nextUi, openS25, placeBet, quizState, rulesThrough, serverClock, stepChip, words } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 300_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-13.2] TC-084 Âm thanh bật: nhạc nền, đúng / sai / hết giờ / 5 giây cuối / thua, phát âm câu nghe', async () => {
  const h = await newHv({ vocab: false, balance: 100 });
  await words(h.gvPage, makeWords(1, 30, { audio: true }), true);
  const page = h.page;
  const audioReq: string[] = [];
  page.on('request', (r) => {
    if (r.url().includes('/api/files/')) audioReq.push(r.url());
  });
  await openS25(page);
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  await page.getByRole('button', { name: 'Âm thanh' }).click();
  await rulesThrough(page);
  await placeBet(page, 10);
  const k = await key(page);
  const L = k.questions.findIndex((q) => q.type === 'listenToHanzi');
  expect(L, 'một câu nghe trong lượt').toBeGreaterThanOrEqual(0);
  expect(L).toBeLessThanOrEqual(16);
  // right answers up to and including the listening question
  for (let i = 0; i <= L; i++) {
    await expect.poll(async () => (await quizState(page)).remainingMs, { timeout: 10_000 }).not.toBeNull();
    await answerUi(page, true);
    await nextUi(page);
  }
  const listenAudio = audioReq.length;
  await answerUi(page, false); // wrong
  await nextUi(page);
  await serverClock(page, 31_000); // timeout (the device counts the last 5 s)
  await expect(page.locator('.quiz-bar')).toContainText('Hết giờ!', { timeout: 45_000 });
  await nextUi(page);
  await answerUi(page, false); // 3rd wrong → lose
  await expect(btn(page, 'Xem kết quả')).toBeVisible();
  await page.waitForTimeout(500);
  const played: string[] = await page.evaluate(() => (window as Window & { __quizSound?: string[] }).__quizSound ?? []);
  console.log('played', JSON.stringify(played.reduce<Record<string, number>>((a, n) => ({ ...a, [n]: (a[n] ?? 0) + 1 }), {})), 'audio requests', listenAudio);
  for (const n of ['music', 'right', 'wrong', 'timeout', 'tick', 'lose']) expect(played, n).toContain(n);
  expect(played.filter((n) => n === 'tick').length).toBeGreaterThanOrEqual(5);
  expect(listenAudio).toBeGreaterThanOrEqual(1);
  await evidence(page, 'TC-084', 1);
});
