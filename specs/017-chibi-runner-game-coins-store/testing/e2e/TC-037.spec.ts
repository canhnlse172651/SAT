/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { banner, Bot, closeOpened, evidence, isolatedHv, makeWords, start3d, words } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-5.6] TC-037 phát âm không tải được trong 2 giây → câu "Chọn chữ Hán của" cùng từ', async ({ browser }) => {
  test.setTimeout(400_000);
  const h = await isolatedHv(browser, { vocab: false });
  await words(h.gvPage, makeWords(1, 20, { audio: true }), true);
  const page = h.page;
  await page.route('**/api/files/*', async (r) => {
    await new Promise((res) => setTimeout(res, 3000));
    await r.continue().catch(() => undefined);
  });
  const run = await start3d(page, { sound: true });
  const bot = new Bot(page, { dodge: true, answer: 'right' });
  const listenIdx = run.questions.findIndex((q: any) => q.type === 'listenToHanzi');
  expect(listenIdx).toBeGreaterThanOrEqual(0);
  expect(listenIdx).toBeLessThan(8);
  const w = run.questions[listenIdx].word;
  await bot.until((s) => s.question?.i === listenIdx, 200_000, 50);
  const tb = bot.runMs;
  let swapped: number | null = null;
  // tới trước cổng (5 giây sau biểu ngữ): theo dõi biểu ngữ
  while (bot.runMs - tb < 4800) {
    await bot.step(50);
    const t = await banner(page).innerText().catch(() => '');
    if (swapped === null && t.startsWith('Chọn chữ Hán của:')) {
      swapped = bot.runMs - tb;
      expect(t.trim()).toBe(`Chọn chữ Hán của: ${w.meaning}`);
      expect((await bot.state()).question?.i).toBe(listenIdx);
      await evidence(page, 'TC-037');
    }
  }
  expect(swapped, 'câu đổi sang dạng nghĩa trước khi tới hàng cổng').not.toBeNull();
  console.log('đổi sau', swapped, 'ms chạy');
});
