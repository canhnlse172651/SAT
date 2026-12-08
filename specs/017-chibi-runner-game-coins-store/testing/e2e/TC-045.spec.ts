/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { Bot, closeOpened, endRun3d, evidence, isolatedHv, makeWords, serverClockReset, start3d, words } from './helpers';

test.afterAll(closeOpened);

// V26-96: lượt 3D — câu 1, 2 cổng sai, câu 3 cổng đúng, rồi "Kết thúc lượt".
test('[017:AC-6.6] TC-045 "Ôn lại từ trong lượt": mỗi từ một lần, từ sai trước, nút nghe chỉ khi có âm thanh', async ({ browser }) => {
  test.setTimeout(400_000);
  const h = await isolatedHv(browser, { vocab: false });
  const all = makeWords(1, 10, { audio: (i) => i < 5 });
  await words(h.gvPage, all, true);
  const page = h.page;
  // "Âm thanh" tắt (mặc định thiết bị mới) → không câu nghe
  const run = await start3d(page, { sound: false });
  expect(run.questions.some((q: any) => q.type === 'listenToHanzi')).toBe(false);
  const bot = new Bot(page, { dodge: true, answer: 'wrong' });
  for (let i = 0; i < 3; i++) {
    bot.o.answer = i < 2 ? 'wrong' : 'right';
    await bot.until((s) => s.question?.i === i, 40_000, 100);
    await bot.until((s) => !s.question, 15_000, 100);
  }
  await endRun3d(page, bot);
  await serverClockReset(page);
  const asked = [0, 1, 2].map((i) => run.questions[i].word.hanzi as string);
  const review = page.getByRole('region', { name: 'Ôn lại từ trong lượt' }).or(page.locator('.word-review'));
  await review.scrollIntoViewIfNeeded();
  const items = review.locator('li');
  await expect(items).toHaveCount(3);
  const texts = await items.allInnerTexts();
  const hanzi = texts.map((t) => t.replace(/^Sai\s*/, '').trim().split(/\s/)[0]);
  expect(new Set(hanzi).size).toBe(3);
  expect(new Set(hanzi.slice(0, 2))).toEqual(new Set(asked.slice(0, 2)));
  expect(hanzi[2]).toBe(asked[2]);
  for (let k = 0; k < 3; k++) {
    const w = all.find((x) => x.hanzi === hanzi[k])!;
    expect(texts[k]!.startsWith('Sai'), `${w.hanzi} Sai?`).toBe(k < 2);
    expect(texts[k]).toContain(w.pinyin);
    expect(texts[k]).toContain(w.meaning);
    await expect(items.nth(k).getByRole('button')).toHaveCount(w.audio ? 1 : 0);
  }
  await evidence(page, 'TC-045');
});
