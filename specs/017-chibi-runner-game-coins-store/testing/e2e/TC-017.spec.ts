/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { banner, Bot, closeOpened, evidence, isolatedHv, makeWords, start3d, words } from './helpers';

test.afterAll(closeOpened);

const TONE = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/i;
const HAN = /\p{Script=Han}/u;

// V26-96: không còn Chế độ đơn giản — biểu ngữ và nhãn ba cổng của lượt 3D.
test('[017:AC-3.2] TC-017 biểu ngữ lượt 3D theo ba dạng câu hỏi', async ({ browser }) => {
  test.setTimeout(600_000);
  const h = await isolatedHv(browser, { vocab: false });
  await words(h.gvPage, makeWords(1, 20, { audio: true }), true);
  const page = h.page;
  const seen = new Set<string>();
  {
    const run = await start3d(page, { sound: true, lobby: true });
    console.log('dạng 10 câu đầu:', run.questions.slice(0, 10).map((q: any) => q.type).join(','));
    const bot = new Bot(page, { dodge: true, answer: 'right' });
    for (let n = 0; n < 10 && seen.size < 3; n++) {
      const s = await bot.until((x) => !!x.question || x.phase === 'ended', 40_000, 100);
      if (s.phase === 'ended') break;
      const q = run.questions[s.question.i];
      // the word's audio starts in real time while the page clock stands still; a real player's 2 s window (AC-5.6) is
      // real time too — give the media 3 s of real time before the clock moves on (QA 2026-12-09: the first, cold
      // listening word of a run needs 1 – 3 s of real time in headless Chromium to reach canplaythrough; stepping the
      // frozen clock past 2 s within a few real ms turned it into a meaning question — AC-5.6's fallback, not AC-3.2's)
      if (q.type === 'listenToHanzi') await page.waitForTimeout(3000);
      // tới khi nhãn cổng hiện (khoảng 4 giây sau biểu ngữ)
      const at = bot.runMs;
      await bot.until(() => bot.runMs - at >= 3800, 10_000, 100);
      await page.waitForTimeout(250);
      const text = (await banner(page).innerText()).replace(/\s+/g, ' ').trim();
      const labels = await page.locator('.gate-label').allInnerTexts();
      expect(labels.length, `câu ${s.question.i}: 3 cổng`).toBe(3);
      if (q.type === 'meaningToHanzi') {
        expect(text).toContain(`Chọn chữ Hán của: ${q.word.meaning}`);
        for (const l of labels) expect(l).toMatch(HAN);
        seen.add(q.type);
      } else if (q.type === 'hanziToPinyin') {
        expect(text).toContain(`${q.word.hanzi} · Chọn pinyin đúng`);
        for (const l of labels) expect(l).toMatch(TONE);
        seen.add(q.type);
      } else {
        expect(q.type).toBe('listenToHanzi');
        expect(text).toContain('Nghe và chọn chữ Hán');
        await expect(banner(page).getByRole('button', { name: 'Nghe lại' })).toBeVisible();
        for (const l of labels) expect(l).toMatch(HAN);
        seen.add(q.type);
      }
      await evidence(page, 'TC-017', q.type);
      await bot.until((x) => !x.question || x.phase === 'ended', 10_000, 100);
    }
  }
  console.log('dạng đã gặp:', [...seen].join(', '));
  expect([...seen].sort()).toEqual(['hanziToPinyin', 'listenToHanzi', 'meaningToHanzi']);
});
