/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { banner, Bot, closeOpened, evidence, isolatedHv, makeWords, start3d, words } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-5.5] TC-036 câu "Nghe": phát một lần, "Nghe lại" phát lại, nút mất sau khi trả lời', async ({ browser }) => {
  test.setTimeout(400_000);
  const h = await isolatedHv(browser, { vocab: false });
  await words(h.gvPage, makeWords(1, 20, { audio: true }), true);
  const page = h.page;
  await page.addInitScript(() => {
    const w = window as any;
    w.__plays = 0;
    const orig = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
      if (!this.muted && this.src.includes('/api/files/')) w.__plays++;
      return orig.call(this);
    };
  });
  const run = await start3d(page, { sound: true });
  const bot = new Bot(page, { dodge: true, answer: 'right' });
  const listenIdx = run.questions.findIndex((q: any) => q.type === 'listenToHanzi');
  expect(listenIdx, 'có câu nghe trong lượt').toBeGreaterThanOrEqual(0);
  expect(listenIdx, 'câu nghe trong 8 câu đầu').toBeLessThan(8);
  await bot.until((s) => s.question?.i === listenIdx, 200_000, 50);
  await page.waitForTimeout(1500); // phát âm tải (thời gian thực)
  await expect(banner(page)).toContainText('Nghe và chọn chữ Hán');
  const replay = page.getByRole('button', { name: 'Nghe lại' });
  await expect(replay).toBeVisible();
  await page.clock.runFor(100);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => (window as any).__plays)).toBe(1);
  await evidence(page, 'TC-036');
  await replay.click();
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => (window as any).__plays)).toBe(2);
  await bot.until((s) => !s.question, 20_000, 50);
  await page.waitForTimeout(300);
  await expect(replay).toHaveCount(0);
});
