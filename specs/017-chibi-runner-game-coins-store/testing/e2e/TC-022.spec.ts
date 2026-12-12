/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { banner, Bot, closeOpened, endRun3d, evidence, isolatedHv, makeWords, serverClockReset, start3d, words } from './helpers';

test.afterAll(closeOpened);

const bannerHas = (q: any) => (q.type === 'meaningToHanzi' ? q.word.meaning : q.type === 'hanziToPinyin' ? q.word.hanzi : 'Nghe và chọn chữ Hán');

// V26-96: lượt 3D — từ của lượt đang chơi cố định từ phản hồi bắt đầu.
test('[017:AC-3.6] TC-022 GV đổi từ giữa lượt: lượt đang chơi giữ từ cũ, lượt mới dùng từ mới', async ({ browser }) => {
  test.setTimeout(300_000);
  const h = await isolatedHv(browser);
  const page = h.page;
  const fresh = makeWords(1, 15, { prefix: '新' });
  const freshHanzi = new Set(fresh.map((w) => w.hanzi));
  const run = await start3d(page);
  const q1 = run.questions[0];
  const q2 = run.questions[1];
  // 2. GV thay toàn bộ từ HSK 1
  await words(h.gvPage, fresh, true);
  // 3. câu 1 cổng đúng
  const bot = new Bot(page, { dodge: true, answer: 'right' });
  await bot.until((s) => s.question?.i === 0, 30_000, 100);
  await page.waitForTimeout(200);
  expect(await banner(page).innerText()).toContain(bannerHas(q1));
  await bot.until((s) => !s.question, 15_000, 100);
  // câu 2 cổng sai
  bot.o.answer = 'wrong';
  await bot.until((s) => s.question?.i === 1, 40_000, 100);
  await page.waitForTimeout(200);
  expect(await banner(page).innerText()).toContain(bannerHas(q2));
  await bot.until((s) => !s.question, 15_000, 100);
  await page.waitForTimeout(150);
  await expect(page.locator('.run-hud__answer')).toContainText(`${q2.word.hanzi} · ${q2.word.pinyin} · ${q2.word.meaning}`);
  await evidence(page, 'TC-022', 1);
  await endRun3d(page, bot);
  const review = page.getByRole('dialog', { name: 'Kết thúc lượt' });
  await review.getByText('Ôn lại từ trong lượt').scrollIntoViewIfNeeded();
  await expect(review.getByText(q1.word.hanzi, { exact: true }).first()).toBeAttached();
  await expect(review.getByText(q2.word.hanzi, { exact: true }).first()).toBeAttached();
  await evidence(page, 'TC-022', 2);
  await serverClockReset(page);
  // 4. "Chơi lại": lượt mới chỉ dùng 15 từ mới
  const started = page.waitForResponse((r) => r.url().endsWith('/api/game/runs') && r.request().method() === 'POST');
  await review.getByRole('button', { name: 'Chơi lại' }).click();
  const r2 = await (await started).json();
  expect(r2.questions.length).toBe(144);
  for (const q of r2.questions) {
    expect(freshHanzi.has(q.word.hanzi), q.word.hanzi).toBe(true);
    for (const o of q.options) if (o.hanzi) expect(freshHanzi.has(o.hanzi), o.hanzi).toBe(true);
  }
});
