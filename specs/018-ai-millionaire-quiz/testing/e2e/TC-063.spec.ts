import { expect, test } from '@playwright/test';
import { btn, closeOpened, evidence, key, makeWords, newHv, playUi, startRound, words } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-10.5] TC-063 "Ôn lại từ trong lượt": 5 từ một lần, 3 từ sai có "Sai" trước, đủ Chữ Hán / Pinyin / nghĩa, nút nghe', async () => {
  const h = await newHv({ vocab: false, balance: 100 });
  const list = makeWords(1, 30, { audio: true });
  await words(h.gvPage, list, true);
  const page = h.page;
  await startRound(page, 10);
  await playUi(page, 'wrrww');
  await btn(page, 'Xem kết quả').click();
  const rows = page.locator('.quiz-review__row');
  await expect(rows).toHaveCount(5);
  const k = await key(page);
  const asked = k.questions.slice(0, 5).map((q) => q.hanzi);
  const wrongWords = [asked[0], asked[3], asked[4]];
  const data = await rows.evaluateAll((els) =>
    els.map((e) => ({
      wrong: !!e.querySelector('.quiz-chip--wrong'),
      chip: e.querySelector('.quiz-chip')?.textContent ?? '',
      hanzi: e.querySelector('.quiz-han')?.textContent ?? '',
      pinyin: e.querySelector('.quiz-pinyin')?.textContent ?? '',
      text: (e as HTMLElement).innerText,
      listen: !!e.querySelector('button'),
    })),
  );
  expect(new Set(data.map((d) => d.hanzi)).size).toBe(5);
  expect(data.slice(0, 3).every((d) => d.wrong && d.chip === 'Sai')).toBe(true);
  expect(data.slice(3).some((d) => d.wrong)).toBe(false);
  expect(new Set(data.slice(0, 3).map((d) => d.hanzi))).toEqual(new Set(wrongWords));
  for (const d of data) {
    const w = list.find((x) => x.hanzi === d.hanzi)!;
    expect(d.pinyin).toBe(w.pinyin);
    expect(d.text).toContain(w.meaning);
    expect(d.listen).toBe(true);
  }
  await evidence(page, 'TC-063', 1);
});
