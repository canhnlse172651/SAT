import { expect, test } from '@playwright/test';
import { banner, Bot, closeOpened, evidence, gameState, newHv, start3d } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-5.1] TC-031 biểu ngữ sau 10 giây chạy, cổng 5 giây sau, câu kế 20 giây sau câu trả lời', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page } = await newHv(browser);
  const run = await start3d(page);
  const bot = new Bot(page, { dodge: true, answer: 'right' });
  const q1 = await bot.until((s) => !!s.question, 30_000, 50);
  const tb1 = bot.runMs;
  expect(Math.abs(tb1 - 10_000), `biểu ngữ câu 1 ở ${tb1} ms`).toBeLessThan(250);
  await page.waitForTimeout(200);
  await expect(banner(page)).toBeVisible();
  // 2. tạm dừng 10 giây (thời gian dừng không tính)
  await page.getByRole('button', { name: 'Tạm dừng' }).click();
  const d0 = (await gameState(page)).distance;
  await page.clock.runFor(10_000);
  expect((await gameState(page)).distance).toBe(d0);
  await page.getByRole('button', { name: 'Tiếp tục' }).click();
  for (let k = 0; k < 3; k++) await page.clock.runFor(1000);
  // 3. hàng cổng: 3 cổng, mỗi cổng một đáp án; tới cổng 5 giây chạy sau biểu ngữ
  let labelsSeen: string[] = [];
  const answered = await bot.until((s) => {
    return !s.question;
  }, 20_000, 50);
  void answered;
  const tg = bot.runMs;
  expect(Math.abs(tg - tb1 - 5000), `cổng ở ${tg - tb1} ms sau biểu ngữ`).toBeLessThan(250);
  // nhãn cổng (trước khi qua cổng ở câu kế)
  const q2 = await bot.until((s) => !!s.question, 30_000, 50);
  const tb2 = bot.runMs;
  expect(Math.abs(tb2 - tg - 20_000), `câu kế ở ${tb2 - tg} ms sau câu trả lời`).toBeLessThan(250);
  await bot.until(() => bot.runMs - tb2 >= 4000, 10_000, 50);
  await page.waitForTimeout(300);
  labelsSeen = await page.locator('.gate-label').allInnerTexts();
  const opts = run.questions[q2.question.i].options.map((o: { hanzi: string; pinyin: string }) =>
    run.questions[q2.question.i].type === 'hanziToPinyin' ? o.pinyin : o.hanzi,
  );
  expect(labelsSeen).toEqual(opts);
  await expect(page.locator('.gate-labels')).toBeVisible();
  await evidence(page, 'TC-031');
  void q1;
});
